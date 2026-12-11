
import api from "./api";

const importCandidates = async (file, jobId) => {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("appliedJob", jobId);

  const response = await api.post(
    "/import/candidates",
    formData
  );

  return response.data;
};

const csvService = {
  importCandidates,
};

export default csvService;
