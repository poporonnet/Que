import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { type Api, api } from "#/api";

export const getBookmarksFactory = (_api: Api) => async () => {
  return [{ name: "general" }, { name: "雑談" }];
};

const getBookmarksQuery = createServerFn({ method: "GET" }).handler(
  getBookmarksFactory(api),
);

export const getBookmarksOptions = () =>
  queryOptions({
    queryKey: ["bookmarks"],
    queryFn: getBookmarksQuery,
  });

export type GetBookmarksQueryRes = Awaited<
  ReturnType<typeof getBookmarksQuery>
>;
