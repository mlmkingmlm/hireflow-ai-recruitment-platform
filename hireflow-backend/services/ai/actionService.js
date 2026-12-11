
import mongoose from "mongoose";
import Candidate from "../../models/candidate.js";

const allowedStages = [
  "applied",
  "screening",
  "interview",
  "technical",
  "selected",
  "rejected",
];

export const proposeCandidateStageUpdate = async (
  candidateId,
  newStage,
  user
) => {
  if (!mongoose.isValidObjectId(candidateId)) {
    throw new Error("Invalid candidate ID");
  }

  if (!allowedStages.includes(newStage)) {
    throw new Error("Invalid hiring stage");
  }

  const filter = {
    _id: candidateId,
  };

  if (user.role !== "admin") {
    filter.createdBy = user._id;
  }

  const candidate = await Candidate.findOne(filter)
    .select("name stage");

  if (!candidate) {
    throw new Error("Candidate not found or access denied");
  }

  return {
    actionType: "UPDATE_CANDIDATE_STAGE",
    candidateId: candidate._id.toString(),
    candidateName: candidate.name,
    currentStage: candidate.stage,
    proposedStage: newStage,
    status: "pending_confirmation",
  };
};
