
import mongoose from "mongoose";
import Job from "../../models/job.js";
import Candidate from "../../models/candidate.js";

// Escape special regex characters to make searches safer.
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const allowedStages = [
  "applied",
  "screening",
  "interview",
  "technical",
  "selected",
  "rejected",
];

// ======================================
// TOOL 1: GET JOBS
// ======================================

export const getJobs = async (args = {}, user) => {
  const filter = {};

  if (user.role !== "admin") {
    filter.createdBy = user._id;
  }

  if (args.status) {
    filter.status = args.status;
  }

  if (args.title) {
    filter.title = {
      $regex: escapeRegex(args.title.trim()),
      $options: "i",
    };
  }

  const jobs = await Job.find(filter)
    .select("title department location employmentType status salaryRange")
    .limit(20)
    .lean();

  return {
    records: jobs,
    sources: jobs.map((job) => ({
      type: "job",
      id: job._id.toString(),
      title: job.title,
    })),
  };
};


// ======================================
// TOOL 2: GET CANDIDATES
// ======================================

export const getCandidates = async (args = {}, user) => {
  const filter = {};

  if (user.role !== "admin") {
    filter.createdBy = user._id;
  }

  if (args.stage) {
    filter.stage = args.stage;
  }

  if (args.skill) {
    filter.skills = {
      $regex: escapeRegex(args.skill.trim()),
      $options: "i",
    };
  }

  if (args.jobTitle) {
    const jobFilter = {
      title: {
        $regex: escapeRegex(args.jobTitle.trim()),
        $options: "i",
      },
    };

    if (user.role !== "admin") {
      jobFilter.createdBy = user._id;
    }

    const matchingJobs = await Job.find(jobFilter)
      .select("_id")
      .lean();

    filter.appliedJob = {
      $in: matchingJobs.map((job) => job._id),
    };
  }

  const candidates = await Candidate.find(filter)
    .select("name skills experience currentLocation stage appliedJob")
    .populate("appliedJob", "title department")
    .limit(20)
    .lean();

  return {
    records: candidates,
    sources: candidates.map((candidate) => ({
      type: "candidate",
      id: candidate._id.toString(),
      title: candidate.name,
    })),
  };
};


// ======================================
// TOOL 3: PROPOSE CANDIDATE STAGE UPDATE
// ======================================

export const proposeCandidateStageUpdate = async (args = {}, user) => {
  const { candidateId, newStage } = args;

  // Validate candidate ID.
  if (!mongoose.isValidObjectId(candidateId)) {
    throw new Error("Invalid candidate ID.");
  }

  // Validate proposed stage.
  if (!allowedStages.includes(newStage)) {
    throw new Error("Invalid hiring stage.");
  }

  // Apply ownership restriction.
  const filter = {
    _id: candidateId,
  };

  if (user.role !== "admin") {
    filter.createdBy = user._id;
  }

  // Fetch candidate without changing the database.
  const candidate = await Candidate.findOne(filter)
    .select("name stage")
    .lean();

  if (!candidate) {
    throw new Error("Candidate not found or access denied.");
  }

  if (candidate.stage === newStage) {
    throw new Error("Candidate is already in this stage.");
  }

  // Return a proposal only. No database update happens here.
  const action = {
    type: "UPDATE_CANDIDATE_STAGE",
    candidateId: candidate._id.toString(),
    candidateName: candidate.name,
    currentStage: candidate.stage,
    proposedStage: newStage,
    status: "pending_confirmation",
  };

  return {
    records: [],
    sources: [
      {
        type: "candidate",
        id: candidate._id.toString(),
        title: candidate.name,
      },
    ],
    action,
  };
};
