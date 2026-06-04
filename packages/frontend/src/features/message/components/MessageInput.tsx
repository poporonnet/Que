import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { MessageInputUI } from "#/ui/message/MessageInputUI";
import { postMessageOptions } from "../queries/postMessage";

type MessageInputProps = {
  channel: {
    id: string;
    name: string;
  };
};

export const MessageInput = ({ channel }: MessageInputProps) => {
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");
  const messages = useMutation(postMessageOptions());

  const onSubmit = async () => {
    if (!message) return;

    messages.mutate(
      {
        data: { channelId: channel.id, content: message },
      },
      {
        onSuccess: () => setMessage(""),
      },
    );
  };

  return (
    <MessageInputUI
      message={message}
      onMessageChange={(message) => {
        setMessage(message);
        setError("");
      }}
      onSubmit={onSubmit}
      channelName={channel.name}
      errorMessage={error}
    />
  );
};
