import {
  appendResponseHeader,
  getRequestHeader,
} from "@tanstack/react-start/server";
import { urlBuilder } from "./urlBuilder";

const buildUrl = urlBuilder(process.env.API_URL);

type ErrorResult = {
  type: string;
  code: string;
  title: string;
};

const createFetchError = async (response: Response): Promise<Error> => {
  const result: ErrorResult = await response.json();
  return new Error(
    `Fetch \`${response.url}\` failed with code \`${result.code}\``,
    { cause: result },
  );
};

const fetchWithCookie: typeof fetch = async (input, init) => {
  const headers = new Headers(init?.headers);
  const cookie = getRequestHeader("Cookie");
  if (cookie != null) {
    headers.append("Cookie", cookie);
  }

  const response = await fetch(input, { ...init, headers });
  appendResponseHeader("Set-Cookie", response.headers.getSetCookie());
  return response;
};

export const fetcher = {
  get: async <Result>(
    path: string,
    query?: Record<string, string | undefined>,
  ) => {
    const url = buildUrl(path, query);
    const response = await fetchWithCookie(url);
    if (!response.ok) throw await createFetchError(response);

    return (await response.json()) as Result;
  },
  post: async <Result, Data = unknown>(path: string, data: Data) => {
    const url = buildUrl(path);
    const response = await fetchWithCookie(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw await createFetchError(response);

    return (await response.json()) as Result;
  },
  put: async <Result, Data = unknown>(path: string, data: Data) => {
    const url = buildUrl(path);
    const response = await fetchWithCookie(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw await createFetchError(response);

    return (await response.json()) as Result;
  },
  delete: async <Result>(path: string) => {
    const url = buildUrl(path);
    const response = await fetchWithCookie(url, {
      method: "DELETE",
    });
    if (!response.ok) throw await createFetchError(response);

    return (await response.json()) as Result;
  },
};
