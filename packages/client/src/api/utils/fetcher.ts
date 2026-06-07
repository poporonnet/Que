import { urlBuilder } from "./urlBuilder";

const buildUrl = urlBuilder(process.env.API_URL);

export const fetcher = {
  get: async <Result, Data = unknown>(path: string, data: Data) => {
    const url = buildUrl(path);
    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return (await response.json()) as Result;
  },
  post: async <Result, Data = unknown>(path: string, data: Data) => {
    const url = buildUrl(path);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return (await response.json()) as Result;
  },
  put: async <Result, Data = unknown>(path: string, data: Data) => {
    const url = buildUrl(path);
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return (await response.json()) as Result;
  },
  delete: async <Result, Data = unknown>(path: string, data: Data) => {
    const url = buildUrl(path);
    const response = await fetch(url, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return (await response.json()) as Result;
  },
};
