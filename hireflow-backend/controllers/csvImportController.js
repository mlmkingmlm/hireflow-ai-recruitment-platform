
import csv from "csv-parser";
import { Readable } from "stream";
import mongoose from "mongoose";

import Candidate from "../models/candidate.js";
import Job from "../models/job.js";

// Normalize CSV column headers
const normalizeHeader = (header) => {
    return header
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
};

// Map different CSV column names to our schema
const headerAliases = {
    name: ["name", "candidatename", "fullname"],
    email: ["email", "emailaddress", "candidateemail"],
    phone: ["phone", "phonenumber", "mobile", "contact"],
    skills: ["skills", "skill", "technologies"],
    experience: ["experience", "yearsofexperience", "experienceyears"],
    currentLocation: ["location", "currentlocation", "city"]
};

const getField = (row, field) => {
    const aliases = headerAliases[field];

    for (const alias of aliases) {
        if (row[alias] !== undefined) {
            return row[alias];
        }
    }

    return undefined;
};

// Normalize phone numbers
const normalizePhone = (phone) => {
    if (!phone) return "";

    return String(phone).trim().replace(/[\s()-]/g, "");
};

// Normalize skills
const normalizeSkills = (skills) => {
    if (!skills) return [];

    return [...new Set(
        String(skills)
            .split(/[;,|]/)
            .map(skill => skill.trim())
            .filter(Boolean)
    )];
};

// IMPORT CANDIDATES FROM CSV
export const importCandidatesCSV = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a CSV file"
            });
        }

        const { appliedJob } = req.body;

        if (!appliedJob || !mongoose.isValidObjectId(appliedJob)) {
            return res.status(400).json({
                success: false,
                message: "A valid appliedJob ID is required"
            });
        }

        // Verify job ownership and status
        const jobFilter = { _id: appliedJob };

        if (req.user.role !== "admin") {
            jobFilter.createdBy = req.user._id;
        }

        const job = await Job.findOne(jobFilter);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or access denied"
            });
        }

        if (job.status !== "open") {
            return res.status(400).json({
                success: false,
                message: "Cannot import candidates into a closed or on-hold job"
            });
        }

        // Parse CSV buffer
        const rows = await new Promise((resolve, reject) => {
            const parsedRows = [];

            Readable.from(req.file.buffer)
                .pipe(csv({
                    mapHeaders: ({ header }) => normalizeHeader(header)
                }))
                .on("data", row => parsedRows.push(row))
                .on("end", () => resolve(parsedRows))
                .on("error", reject);
        });

        if (!rows.length) {
            return res.status(400).json({
                success: false,
                message: "CSV file is empty"
            });
        }

        // Validate required headers
        const headers = Object.keys(rows[0]);

        const hasName = headerAliases.name.some(
            alias => headers.includes(alias)
        );

        const hasEmail = headerAliases.email.some(
            alias => headers.includes(alias)
        );

        if (!hasName || !hasEmail) {
            return res.status(400).json({
                success: false,
                message: "CSV must contain candidate name and email columns"
            });
        }

        const seenEmails = new Set();
        const validCandidates = [];
        const failedRecords = [];

        // Clean and validate each row
        rows.forEach((row, index) => {
            const name = String(getField(row, "name") || "").trim();

            const email = String(
                getField(row, "email") || ""
            ).trim().toLowerCase();

            const phone = normalizePhone(
                getField(row, "phone")
            );

            const skills = normalizeSkills(
                getField(row, "skills")
            );

            const experienceValue = getField(row, "experience");

            const experience = experienceValue === undefined ||
                String(experienceValue).trim() === ""
                ? 0
                : Number(experienceValue);

            const currentLocation = String(
                getField(row, "currentLocation") || ""
            ).trim();

            const rowNumber = index + 2;

            // Required fields
            if (!name || !email) {
                failedRecords.push({
                    row: rowNumber,
                    email,
                    reason: "Name and email are required"
                });
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email)) {
                failedRecords.push({
                    row: rowNumber,
                    email,
                    reason: "Invalid email address"
                });
                return;
            }

            // Experience validation
            if (!Number.isFinite(experience) || experience < 0) {
                failedRecords.push({
                    row: rowNumber,
                    email,
                    reason: "Experience must be a valid non-negative number"
                });
                return;
            }

            // Duplicate inside uploaded CSV
            if (seenEmails.has(email)) {
                failedRecords.push({
                    row: rowNumber,
                    email,
                    reason: "Duplicate email in uploaded CSV"
                });
                return;
            }

            seenEmails.add(email);

            validCandidates.push({
                name,
                email,
                phone,
                skills,
                experience,
                currentLocation,
                appliedJob: job._id,
                assignedTo: req.user._id,
                createdBy: req.user._id
            });
        });

        // Check existing candidates in database
        const emails = validCandidates.map(item => item.email);

        const existingCandidates = await Candidate.find({
            appliedJob: job._id,
            email: { $in: emails }
        }).select("email");

        const existingEmails = new Set(
            existingCandidates.map(item => item.email)
        );

        const newCandidates = validCandidates.filter(candidate => {
            if (existingEmails.has(candidate.email)) {
                failedRecords.push({
                    email: candidate.email,
                    reason: "Candidate already exists for this job"
                });
                return false;
            }

            return true;
        });

        // Bulk insert valid candidates
        let imported = 0;

        if (newCandidates.length) {
            const result = await Candidate.insertMany(
                newCandidates,
                { ordered: false }
            );

            imported = result.length;
        }

        return res.status(200).json({
            success: true,
            message: "CSV import completed",
            summary: {
                totalRecords: rows.length,
                imported,
                failed: failedRecords.length
            },
            failedRecords
        });

    } catch (error) {
        console.error("CSV Import Error:", error);

        return res.status(500).json({
            success: false,
            message: "CSV import failed"
        });
    }
};
