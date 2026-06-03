export const urlBuilder =
  (base: string) => (path: string, query?: Record<string, string>) => {
    const params = query ? `?${new URLSearchParams(query)}` : "";
    return `${base}${path}${params}`;
  };
