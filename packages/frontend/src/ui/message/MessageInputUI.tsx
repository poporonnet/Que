import { Textarea } from "@mantine/core";
import type { KeyboardEvent } from "react";

export type MessageInputUIProps = {
  message?: string;
  channelName: string;
  onMessageChange: (message: string) => void;
  onSubmit: () => void;
  errorMessage: string;
};

export const MessageInputUI = ({
  message,
  channelName,
  onMessageChange,
  onSubmit,
  errorMessage,
}: MessageInputUIProps) => {
  const placeholder = `${channelName} への投稿`;
  const ariaLabel = `${channelName} へメッセージを入力`;
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    if (e.nativeEvent.isComposing) return;
    e.preventDefault();
    onSubmit();
  };

  return (
    <Textarea
      w="100%"
      aria-label={ariaLabel}
      autosize
      maxRows={10}
      value={message}
      onChange={(e) => onMessageChange(e.currentTarget.value)}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      error={errorMessage}
    />
  );
};
