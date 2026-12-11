
import mongoose from "mongoose";
import Candidate from "../models/candidate.js";
import Job from "../models/job.js";

// Helper: Recruiters can only access their own records
const getCandidateFilter = (user, id) => {
    const filter = { _id: id };

    if (user.role !== "admin") {
        filter.createdBy = user._id;
    }

    return filter;
};

// CREATE CANDIDATE
export const createCandidate = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            skills,
            experience,
            currentLocation,
            appliedJob
        } = req.body;

        if (!name || !email || !appliedJob) {
            return res.status(400).json({
                success: false,
                message: "Name, email and applied job are required"
            });
        }

        if (!mongoose.isValidObjectId(appliedJob)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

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
                message: "Cannot apply to a closed or on-hold job"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingCandidate = await Candidate.findOne({
            email: normalizedEmail,
            appliedJob
        });

        if (existingCandidate) {
            return res.status(409).json({
                success: false,
                message: "Candidate already exists for this job"
            });
        }

        const candidate = await Candidate.create({
            name,
            email: normalizedEmail,
            phone,
            skills,
            experience,
            currentLocation,
            appliedJob,
            assignedTo: req.user._id,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Candidate created successfully",
            data: candidate
        });

    } catch (error) {
        console.error("Create Candidate Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create candidate"
        });
    }
};


// GET ALL CANDIDATES
export const getAllCandidates = async (req, res) => {
    try {
        const {
            search,
            stage,
            job,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

        const filter = {};

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        if (search?.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } }
            ];
        }

        const allowedStages = [
            "applied",
            "screening",
            "interview",
            "technical",
            "selected",
            "rejected"
        ];

        if (stage) {
            if (!allowedStages.includes(stage)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid candidate stage"
                });
            }

            filter.stage = stage;
        }

        if (job) {
            if (!mongoose.isValidObjectId(job)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job ID"
                });
            }

            filter.appliedJob = job;
        }

        const skip = (currentPage - 1) * pageSize;

        const [candidates, total] = await Promise.all([
            Candidate.find(filter)
                .populate("appliedJob", "title department location")
                .populate("assignedTo", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),

            Candidate.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: candidates.length,
            pagination: {
                total,
                page: currentPage,
                limit: pageSize,
                totalPages: Math.ceil(total / pageSize)
            },
            data: candidates
        });

    } catch (error) {
        console.error("Get Candidates Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch candidates"
        });
    }
};


// GET SINGLE CANDIDATE
export const getSingleCandidate = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid candidate ID"
            });
        }

        const candidate = await Candidate.findOne(
            getCandidateFilter(req.user, id)
        )
            .populate("appliedJob", "title department location")
            .populate("assignedTo", "name email");

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: candidate
        });

    } catch (error) {
        console.error("Get Candidate Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch candidate"
        });
    }
};


// UPDATE CANDIDATE
export const updateCandidate = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid candidate ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "phone",
            "skills",
            "experience",
            "currentLocation",
            "appliedJob"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        if (updates.email) {
            updates.email = updates.email.trim().toLowerCase();
        }

        if (updates.appliedJob) {
            if (!mongoose.isValidObjectId(updates.appliedJob)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job ID"
                });
            }

            const jobFilter = { _id: updates.appliedJob };

            if (req.user.role !== "admin") {
                jobFilter.createdBy = req.user._id;
            }

            const job = await Job.findOne(jobFilter);

            if (!job || job.status !== "open") {
                return res.status(400).json({
                    success: false,
                    message: "Target job is unavailable"
                });
            }
        }

        const candidate = await Candidate.findOneAndUpdate(
            getCandidateFilter(req.user, id),
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("appliedJob", "title department location")
            .populate("assignedTo", "name email");

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Candidate updated successfully",
            data: candidate
        });

    } catch (error) {
        console.error("Update Candidate Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to update candidate"
        });
    }
};


// UPDATE HIRING STAGE

export const updateCandidateStage = async (req, res) => {
    try {
        const { id } = req.params;
        const { stage } = req.body;

        const allowedStages = [
            "applied",
            "screening",
            "interview",
            "technical",
            "selected",
            "rejected",
        ];

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid candidate ID",
            });
        }

        if (!allowedStages.includes(stage)) {
            return res.status(400).json({
                success: false,
                message: "Invalid hiring stage",
            });
        }

        const candidate = await Candidate.findOneAndUpdate(
            getCandidateFilter(req.user, id),
            { $set: { stage } },
            {
                new: true,
                runValidators: true,
            }
        )
            .populate("appliedJob", "title department location");

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found or access denied",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Candidate moved to ${stage}`,
            data: candidate,
        });

    } catch (error) {
        console.error("Stage Update Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update candidate stage",
        });
    }
};



// DELETE CANDIDATE
export const deleteCandidate = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid candidate ID"
            });
        }

        const candidate = await Candidate.findOneAndDelete(
            getCandidateFilter(req.user, id)
        );

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Candidate deleted successfully"
        });

    } catch (error) {
        console.error("Delete Candidate Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete candidate"
        });
    }
};
