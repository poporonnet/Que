export const urlBuilder =
  (base: string) => (path: string, query?: Record<string, string | undefined>) => {
    const entries =
      query != null
        ? Object.entries(query).filter(
            (entry): entry is [string, string] => entry[1] !== undefined,
          )
        : [];
    const params =
      entries.length > 0 ? `?${new URLSearchParams(entries)}` : "";
    return `${base}${path}${params}`;
  };
