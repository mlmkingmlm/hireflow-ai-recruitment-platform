
import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true
        },

        skills: [{
            type: String,
            trim: true
        }],

        experience: {
            type: Number,
            min: 0,
            default: 0
        },

        currentLocation: {
            type: String,
            trim: true
        },

        appliedJob: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },

        stage: {
            type: String,
            enum: [
                "applied",
                "screening",
                "interview",
                "technical",
                "selected",
                "rejected"
            ],
            default: "applied"
        },

        resume: {
            type: String,
            default: null
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

candidateSchema.index({ appliedJob: 1, stage: 1 });
candidateSchema.index({ email: 1 });

const Candidate = mongoose.model(
    "Candidate",
    candidateSchema
);

export default Candidate;
