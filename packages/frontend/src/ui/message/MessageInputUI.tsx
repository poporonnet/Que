import { Textarea } from "@mantine/core";

export type MessageInputUIProps = {
  message: string;
  channelName: string;
  onMessageChange: (message: string) => void;
  onSubmit: (
    message: string,
    onMessageChange: (message: string) => void,
  ) => void;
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

  return (
    <Textarea
      w="100%"
      aria-label={ariaLabel}
      autosize
      maxRows={10}
      value={message}
      onChange={(e) => onMessageChange(e.currentTarget.value)}
      onKeyDown={() => onSubmit(message, onMessageChange)}
      placeholder={placeholder}
      error={errorMessage}
    />
  );
};
