import { useState, useEffect, useCallback } from 'react';
import { ChatMessage, ChatResponse, SendMessageRequest } from '@/shared/types';

export function useChat(sessionId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load messages for the session
  const loadMessages = useCallback(async () => {
    try {
      const response = await fetch(`/api/chat/${sessionId}`);
      const data: ChatResponse = await response.json();
      
      if (data.success && data.messages) {
        setMessages(data.messages);
      } else {
        setError(data.error || 'Failed to load messages');
      }
    } catch (err) {
      setError('Failed to load messages');
      console.error('Error loading messages:', err);
    }
  }, [sessionId]);

  // Send a message
  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const request: SendMessageRequest = {
        session_id: sessionId,
        message: message.trim(),
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data: ChatResponse = await response.json();

      if (data.success && data.messages) {
        setMessages(data.messages);
      } else {
        setError(data.error || 'Failed to send message');
      }
    } catch (err) {
      setError('Failed to send message');
      console.error('Error sending message:', err);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  // Load messages on mount
  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  return {
    messages,
    loading,
    error,
    sendMessage,
    refreshMessages: loadMessages,
  };
}
