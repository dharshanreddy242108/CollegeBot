import { useEffect, useRef } from 'react';
import { useChat } from '@/react-app/hooks/useChat';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { Bot, AlertCircle } from 'lucide-react';

interface ChatWindowProps {
  sessionId: string;
}

export default function ChatWindow({ sessionId }: ChatWindowProps) {
  const { messages, loading, error, sendMessage } = useChat(sessionId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3 max-w-4xl mx-auto">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-gray-900">CollegeBot</h1>
            <p className="text-sm text-gray-600">Your AI college enquiry assistant</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center mb-4">
                <Bot size={32} className="text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Welcome to CollegeBot!
              </h2>
              <p className="text-gray-600 max-w-md">
                I'm here to help you with college admissions, programs, campus life, and more. 
                Ask me anything to get started!
              </p>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                <button
                  onClick={() => sendMessage("What are the typical admission requirements for universities?")}
                  className="p-3 text-left bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-900">Admission Requirements</span>
                  <p className="text-xs text-gray-600 mt-1">Learn about typical requirements</p>
                </button>
                <button
                  onClick={() => sendMessage("How can I find scholarships and financial aid?")}
                  className="p-3 text-left bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-900">Financial Aid</span>
                  <p className="text-xs text-gray-600 mt-1">Explore funding options</p>
                </button>
                <button
                  onClick={() => sendMessage("What should I consider when choosing a major?")}
                  className="p-3 text-left bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-900">Choosing a Major</span>
                  <p className="text-xs text-gray-600 mt-1">Find the right program</p>
                </button>
                <button
                  onClick={() => sendMessage("Tell me about campus life and what to expect")}
                  className="p-3 text-left bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-900">Campus Life</span>
                  <p className="text-xs text-gray-600 mt-1">Discover student experiences</p>
                </button>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="px-4 py-2 bg-red-50 border-t border-red-200">
          <div className="flex items-center gap-2 max-w-4xl mx-auto">
            <AlertCircle size={16} className="text-red-600" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Input */}
      <ChatInput onSendMessage={sendMessage} loading={loading} />
    </div>
  );
}
