
import api from "./api";

// ======================================
// AI CHAT SERVICE
// ======================================

export const sendAIMessage = async (message) => {
  const response = await api.post("/ai/chat", {
    message,
  });

  return response.data;
};

// ======================================
// CANDIDATE STAGE UPDATE SERVICE
// ======================================

export const updateCandidateStage = async (
  candidateId,
  stage
) => {
  const response = await api.patch(
    `/candidates/${candidateId}/stage`,
    { stage }
  );

  return response.data;
};
