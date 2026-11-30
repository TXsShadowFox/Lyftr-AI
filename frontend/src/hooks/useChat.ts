import { useCallback, useRef, useState } from "react";

import { ApiError, RequestTimeoutError, describeApiError, fetchSessionMessages, sendChat } from "../lib/api";
import { createSessionId } from "../lib/session";
import type { ChatMetadata, UiMessage } from "../types";

export interface SendOptions {
  systemPrompt: string;
  promptTouched: boolean;
}

function localId(prefix: string): string {
  const random =
    globalThis.crypto?.randomUUID?.() ??
    Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  return `${prefix}-${random}`;
}

export function useChat() {
  const [sessionId, setSessionId] = useState(createSessionId);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryText, setRetryText] = useState<string | null>(null);
  const [canCheckStatus, setCanCheckStatus] = useState(false);
  const [uncertainText, setUncertainText] = useState<string | null>(null);
  const [uncertainMinimumCount, setUncertainMinimumCount] = useState(0);
  const [lastMetadata, setLastMetadata] = useState<ChatMetadata | null>(null);
  const sendingRef = useRef(false);
  const activeSessionRef = useRef(sessionId);

  const send = useCallback(
    async (raw: string, options: SendOptions) => {
      if (sendingRef.current) {
        return;
      }

      const message = raw.trim();
      if (!message) {
        return;
      }
      if (message.length > 4000) {
        setError(
          "Messages are limited to 4,000 characters. Shorten your message and try again.",
        );
        return;
      }

      sendingRef.current = true;
      setIsSending(true);
      setError(null);
      setRetryText(null);
      setCanCheckStatus(false);
      setUncertainText(null);
      setInput("");

      const optimistic: UiMessage = {
        id: localId("user"),
        role: "user",
        content: message,
      };
      setMessages((current) => [...current, optimistic]);

      try {
        const response = await sendChat({
          session_id: sessionId,
          message,
          client_utc_offset_minutes: -new Date().getTimezoneOffset(),
          ...(options.promptTouched
            ? { system_prompt: options.systemPrompt }
            : {}),
        });

        const assistant: UiMessage = {
          id: localId("assistant"),
          role: "assistant",
          content: response.reply,
          metadata: response.metadata,
        };
        setMessages((current) => [...current, assistant]);
        setLastMetadata(response.metadata);
      } catch (requestError) {
        // A timed-out or disconnected browser may miss a successful server
        // response. Keep explicit retry only when the server returned a known
        // error, to avoid silently creating duplicate turns.
        setMessages((current) =>
          current.filter((item) => item.id !== optimistic.id),
        );
        setError(describeApiError(requestError));
        setRetryText(requestError instanceof ApiError && requestError.status === 503 ? message : null);
        setCanCheckStatus(requestError instanceof RequestTimeoutError || !(requestError instanceof ApiError));
        setUncertainText(requestError instanceof ApiError ? null : message);
        setUncertainMinimumCount(messages.length + 2);
      } finally {
        sendingRef.current = false;
        setIsSending(false);
      }
    },
    [sessionId, messages.length],
  );

  const retry = useCallback(
    (options: SendOptions) => {
      if (!retryText) {
        return;
      }
      void send(retryText, options);
    },
    [retryText, send],
  );

  const newSession = useCallback(() => {
    if (sendingRef.current) {
      return;
    }
    const nextId = createSessionId();
    activeSessionRef.current = nextId;
    setSessionId(nextId);
    setMessages([]);
    setInput("");
    setError(null);
    setRetryText(null);
    setCanCheckStatus(false);
    setUncertainText(null);
    setLastMetadata(null);
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
    setRetryText(null);
    setCanCheckStatus(false);
    setUncertainText(null);
  }, []);

  const checkStatus = useCallback(async () => {
    try {
      const history = await fetchSessionMessages(sessionId);
      if (activeSessionRef.current !== sessionId) return;
      const restored: UiMessage[] = history.messages.flatMap((item, index) => {
        if (item.role === "assistant" && !item.metadata) return [];
        return [{ ...item, id: `stored-${index}` } as UiMessage];
      });
      setMessages(restored);
      const lastAssistant = [...restored].reverse().find((item) => item.role === "assistant");
      setLastMetadata(lastAssistant?.role === "assistant" ? lastAssistant.metadata : null);
      const completed = history.messages.length >= uncertainMinimumCount
        && history.messages[uncertainMinimumCount - 2]?.role === "user"
        && history.messages[uncertainMinimumCount - 2]?.content === uncertainText
        && history.messages[uncertainMinimumCount - 1]?.role === "assistant";
      setError(completed ? null : "Session history refreshed. Your last message is not saved yet; it may still be processing. Check again in a moment.");
      if (completed) {
        setCanCheckStatus(false);
        setUncertainText(null);
      }
    } catch (checkError) {
      if (activeSessionRef.current !== sessionId) return;
      setError(checkError instanceof ApiError && checkError.status === 404
        ? "No saved messages yet. The server may still be processing your request. Check again in a moment."
        : "Could not check session history. Please try again in a moment.");
    }
  }, [sessionId, uncertainText, uncertainMinimumCount]);

  return {
    sessionId,
    messages,
    input,
    setInput,
    isSending,
    error,
    canRetry: Boolean(retryText),
    canCheckStatus,
    lastMetadata,
    send,
    retry,
    checkStatus,
    newSession,
    dismissError,
  };
}
