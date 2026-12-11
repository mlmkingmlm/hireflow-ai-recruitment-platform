
import Job from "../models/job.js";
import Candidate from "../models/candidate.js";

// DASHBOARD OVERVIEW
export const getDashboardOverview = async (req, res) => {
    try {
        const jobFilter = {};
        const candidateFilter = {};

        // Recruiter sees only their own data
        if (req.user.role !== "admin") {
            jobFilter.createdBy = req.user._id;
            candidateFilter.createdBy = req.user._id;
        }

        const [
            totalJobs,
            openJobs,
            closedJobs,
            onHoldJobs,
            totalCandidates,
            selectedCandidates,
            rejectedCandidates
        ] = await Promise.all([
            Job.countDocuments(jobFilter),

            Job.countDocuments({
                ...jobFilter,
                status: "open"
            }),

            Job.countDocuments({
                ...jobFilter,
                status: "closed"
            }),

            Job.countDocuments({
                ...jobFilter,
                status: "on-hold"
            }),

            Candidate.countDocuments(candidateFilter),

            Candidate.countDocuments({
                ...candidateFilter,
                stage: "selected"
            }),

            Candidate.countDocuments({
                ...candidateFilter,
                stage: "rejected"
            })
        ]);

        return res.status(200).json({
            success: true,
            data: {
                jobs: {
                    total: totalJobs,
                    open: openJobs,
                    closed: closedJobs,
                    onHold: onHoldJobs
                },

                candidates: {
                    total: totalCandidates,
                    selected: selectedCandidates,
                    rejected: rejectedCandidates,
                    active: totalCandidates -
                        selectedCandidates -
                        rejectedCandidates
                }
            }
        });

    } catch (error) {
        console.error("Dashboard Overview Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard overview"
        });
    }
};


// CANDIDATE PIPELINE
export const getCandidatePipeline = async (req, res) => {
    try {
        const match = {};

        if (req.user.role !== "admin") {
            match.createdBy = req.user._id;
        }

        const pipeline = await Candidate.aggregate([
            {
                $match: match
            },
            {
                $group: {
                    _id: "$stage",
                    total: {
                        $sum: 1
                    }
                }
            },
            {
                $sort: {
                    _id: 1
                }
            }
        ]);

        const stages = [
            "applied",
            "screening",
            "interview",
            "technical",
            "selected",
            "rejected"
        ];

        const formattedPipeline = stages.map(stage => {
            const result = pipeline.find(
                item => item._id === stage
            );

            return {
                stage,
                count: result ? result.total : 0
            };
        });

        return res.status(200).json({
            success: true,
            data: formattedPipeline
        });

    } catch (error) {
        console.error("Candidate Pipeline Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch candidate pipeline"
        });
    }
};


// RECENT CANDIDATES
export const getRecentCandidates = async (req, res) => {
    try {
        const filter = {};

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        const candidates = await Candidate.find(filter)
            .populate("appliedJob", "title department")
            .populate("assignedTo", "name")
            .sort({ createdAt: -1 })
            .limit(5)
            .select("-__v");

        return res.status(200).json({
            success: true,
            count: candidates.length,
            data: candidates
        });

    } catch (error) {
        console.error("Recent Candidates Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch recent candidates"
        });
    }
};
