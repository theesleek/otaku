import api from "./client";

export const searchContent = async ({ query, type = "auto" }) => {
  const { data } = await api.get("/search", {
    params: { q: query, type },
  });
  return data;
};
