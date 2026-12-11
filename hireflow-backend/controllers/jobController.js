
import mongoose from "mongoose";
import Job from "../models/job.js";
import Candidate from "../models/candidate.js";

// CREATE JOB
export const createJob = async (req, res) => {
    try {
        const {
            title,
            department,
            description,
            location,
            employmentType,
            salaryRange,
            requirements
        } = req.body;

        if (!title || !department || !description || !location) {
            return res.status(400).json({
                success: false,
                message: "Title, department, description and location are required"
            });
        }

        const job = await Job.create({
            title,
            department,
            description,
            location,
            employmentType,
            salaryRange,
            requirements,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Job created successfully",
            data: job
        });

    } catch (error) {
        console.error("Create Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create job"
        });
    }
};


// GET ALL JOBS
export const getAllJobs = async (req, res) => {
    try {
        const filter = req.user.role === "admin"
            ? {}
            : { createdBy: req.user._id };

        const jobs = await Job.find(filter)
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: jobs.length,
            data: jobs
        });

    } catch (error) {
        console.error("Get Jobs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch jobs"
        });
    }
};


// GET SINGLE JOB
export const getSingleJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        const job = await Job.findOne(filter)
            .populate("createdBy", "name email");

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: job
        });

    } catch (error) {
        console.error("Get Single Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch job"
        });
    }
};


// UPDATE JOB
export const updateJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const allowedFields = [
            "title",
            "department",
            "description",
            "location",
            "employmentType",
            "salaryRange",
            "requirements",
            "status"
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
                message: "No valid fields provided for update"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        const job = await Job.findOneAndUpdate(
            filter,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job updated successfully",
            data: job
        });

    } catch (error) {
        console.error("Update Job Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to update job"
        });
    }
};


// DELETE JOB
export const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        const hasCandidates = await Candidate.exists({
            appliedJob: id
        });

        if (hasCandidates) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete job because candidates are associated with it. Close the job instead."
            });
        }

        const job = await Job.findOneAndDelete(filter);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job deleted successfully"
        });

    } catch (error) {
        console.error("Delete Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete job"
        });
    }
};
