import { useEffect, useState } from 'react';
import ChatWindow from '@/react-app/components/ChatWindow';

export default function Home() {
  const [sessionId, setSessionId] = useState<string>('');

  useEffect(() => {
    // Generate a unique session ID for this chat session
    const generateSessionId = () => {
      return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    };

    // Check if there's an existing session in localStorage
    const existingSession = localStorage.getItem('chat_session_id');
    if (existingSession) {
      setSessionId(existingSession);
    } else {
      const newSessionId = generateSessionId();
      localStorage.setItem('chat_session_id', newSessionId);
      setSessionId(newSessionId);
    }
  }, []);

  if (!sessionId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
        </div>
        <p className="mt-4 text-gray-600">Loading ChatBot...</p>
      </div>
    );
  }

  return (
    <div className="h-screen">
      <ChatWindow sessionId={sessionId} />
    </div>
  );
}
