import api from "./client";

export const getItems = async () => {
  const { data } = await api.get("/items");
  return data;
};

export const addItem = async (payload) => {
  const { data } = await api.post("/items", payload);
  return data;
};

export const updateItem = async (id, payload) => {
  const { data } = await api.put(`/items/${id}`, payload);
  return data;
};

export const deleteItem = async (id) => {
  await api.delete(`/items/${id}`);
};
