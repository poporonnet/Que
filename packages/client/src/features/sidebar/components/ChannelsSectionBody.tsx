import { useSuspenseQuery } from "@tanstack/react-query";
import { getChannelsOptions } from "../queries/getChannels";

export const ChannelsSectionBody = () => {
  useSuspenseQuery(getChannelsOptions({}));

  return <>TODO: ChannelTreeUI</>;
};
