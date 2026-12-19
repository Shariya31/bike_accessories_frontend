import API from "./axios";

export const getCountApi = ({ page = 0, limit = 10, deleteType = "SD" }) =>
  API.get("/api/v1/dashboard/count", {
    params: {
      page,
      limit,
      deleteType,
    },
  });