import { Textarea } from "@mantine/core";
import type { KeyboardEvent } from "react";

export type MessageInputUIProps = {
  message: string;
  channelName: string;
  onMessageChange: (message: string) => void;
  onSend: (message: string) => void;
};

export const MessageInputUI = ({
  message,
  channelName,
  onMessageChange,
  onSend,
}: MessageInputUIProps) => {
  const placeholder = `${channelName} への投稿`;

  /*
   * Message のバリデーションは packages/core/src/channel/model/message.ts の定義に従う
   */
  const MESSAGE_TEXT_MAX_LENGTH = 4000;
  const messageTextError = (message: string) => {
    const trimmed = message.trim();
    if (trimmed.length > MESSAGE_TEXT_MAX_LENGTH) {
      return `文字数は${MESSAGE_TEXT_MAX_LENGTH}文字以下です`;
    }
    return "";
  };
  const errorMessage = messageTextError(message);
  const ariaLabel = `${channelName} へメッセージを入力`;

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    if (e.nativeEvent.isComposing) return;
    e.preventDefault();
    if (errorMessage) return;
    const trimmed = message.trim();
    if (trimmed.length === 0) return;

    // TODO: onSendが失敗した場合はclearしない
    onSend(trimmed);
    onMessageChange("");
  };

  return (
    <Textarea
      w="100%"
      aria-label={ariaLabel}
      autosize
      maxRows={10}
      value={message}
      onChange={(e) => onMessageChange(e.currentTarget.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      error={errorMessage}
    />
  );
};
