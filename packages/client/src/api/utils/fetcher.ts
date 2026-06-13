import { urlBuilder } from "./urlBuilder";

const buildUrl = urlBuilder(process.env.API_URL);

export const fetcher = {
  get: async <Result>(
    path: string,
    query?: Record<string, string | undefined>,
  ) => {
    const url = buildUrl(path, query);
    const response = await fetch(url);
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
  delete: async <Result>(path: string) => {
    const url = buildUrl(path);
    const response = await fetch(url, {
      method: "DELETE",
    });
    return (await response.json()) as Result;
  },
};
