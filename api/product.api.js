import API from "./axios";

export const getProductApi = ({ page = 0, limit = 10, deleteType = "SD" }) =>
  API.get("/api/v1/product", {
    params: {
      page,
      limit,
      deleteType,
    },
  });

export const createProductApi = (data) =>
  API.post("/api/v1/product/create", data);

export const getProductById = (id) =>
  API.get(`/api/v1/product/get-product/${id}`)

export const updateProductApi = async (values) => {
    const { data } = await API.put(`/api/v1/product/update`, {
        payload: values
    });

    return data;
};