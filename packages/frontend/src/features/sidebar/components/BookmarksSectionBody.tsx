import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ChannelUI } from "#/ui/channel/ChannelUI";
import { getBookmarksOptions } from "../queries/getBookmarks";

export const BookmarksSectionBody = () => {
  const bookmarks = useSuspenseQuery(getBookmarksOptions());

  const navigate = useNavigate();

  return (
    <>
      {bookmarks.data.map((bookmark) => (
        <ChannelUI
          name={bookmark.name}
          onClick={() => navigate({ to: "/" })}
          key={bookmark.name}
        />
      ))}
    </>
  );
};
