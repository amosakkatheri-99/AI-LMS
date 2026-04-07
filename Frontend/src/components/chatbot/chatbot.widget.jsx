import { useState, useRef, useEffect, useCallback } from "react";
import { askAI, getChatHistory } from "../../api/chatbotApi";
import {
  PaperAirplaneIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
  SparklesIcon,
  ArrowPathIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { formatDateTime } from "../../utils/helpers";

// Predefined suggestions that don't need state setter
const SUGGESTIONS = [
  "What courses are available?",
  "Help me with my assignment",
  "When is my next class?",
  "How's my progress?",
];

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Memoize loadChatHistory
  const loadChatHistory = useCallback(async () => {
    if (!sessionId) return;

    try {
      const response = await getChatHistory({ sessionId });
      if (response.data?.messages) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error("Failed to load chat history:", error);
    }
  }, [sessionId]);

  // Load chat history when widget opens
  useEffect(() => {
    if (isOpen && sessionId) {
      loadChatHistory();
    }
  }, [isOpen, sessionId, loadChatHistory]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when widget opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 300);
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!message.trim() || isLoading) return;

    const userMessage = message.trim();
    setMessage("");

    // Add user message to UI immediately
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
        timestamp: new Date(),
      },
    ]);

    setIsLoading(true);

    try {
      const res = await askAI({
        message: userMessage,
        sessionId,
      });

      // Add AI response to UI
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data.message,
          timestamp: new Date(),
        },
      ]);

      // Save session ID for conversation continuity
      if (res.data.sessionId) {
        setSessionId(res.data.sessionId);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I'm having trouble connecting. Please try again.",
          timestamp: new Date(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setSessionId(null);
  };

  const handleSuggestionClick = (suggestion) => {
    setMessage(suggestion);
    // Small delay to ensure state updates
    setTimeout(() => sendMessage(), 100);
  };

  const MessageBubble = ({ msg }) => {
    const isUser = msg.role === "user";

    return (
      <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
        <div
          className={`flex max-w-[80%] ${
            isUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* Avatar */}
          <div className={`shrink-0 ${isUser ? "ml-3" : "mr-3"}`}>
            {isUser ? (
              <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full">
                <UserIcon className="w-4 h-4 text-white" />
              </div>
            ) : (
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-indigo-600">
                <SparklesIcon className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {/* Message Content */}
          <div>
            <div
              className={`
                rounded-2xl px-4 py-2
                ${
                  isUser
                    ? "bg-blue-600 text-white rounded-br-none"
                    : msg.isError
                    ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none"
                }
              `}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
            <p className="px-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
              {formatDateTime(msg.timestamp)}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const TypingIndicator = () => (
    <div className="flex justify-start mb-4">
      <div className="flex max-w-[80%] flex-row">
        <div className="mr-3 shrink-0">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-indigo-600">
            <SparklesIcon className="w-4 h-4 text-white" />
          </div>
        </div>
        <div className="px-4 py-3 bg-gray-100 rounded-bl-none dark:bg-gray-700 rounded-2xl">
          <div className="flex gap-1">
            <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-2 h-2 bg-gray-500 rounded-full dark:bg-gray-400 animate-bounce"></div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          fixed bottom-6 right-6 z-50
          bg-linear-to-r from-blue-600 to-indigo-600
          text-white rounded-full p-4 shadow-lg
          transform transition-all duration-300 hover:scale-110
          ${isOpen ? "rotate-90" : "rotate-0"}
        `}
      >
        {isOpen ? (
          <XMarkIcon className="w-6 h-6" />
        ) : (
          <ChatBubbleLeftRightIcon className="w-6 h-6" />
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed z-50 overflow-hidden bg-white shadow-2xl bottom-24 right-6 w-96 dark:bg-gray-800 rounded-2xl animate-slideUp">
          {/* Header */}
          <div className="flex items-center justify-between p-4 text-white bg-linear-to-r from-blue-600 to-indigo-600">
            <div className="flex items-center gap-2">
              <SparklesIcon className="w-5 h-5" />
              <h3 className="font-semibold">AI Learning Assistant</h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={clearChat}
                className="p-1 transition-colors rounded hover:bg-white/20"
                title="Clear chat"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 transition-colors rounded hover:bg-white/20"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="p-4 overflow-y-auto h-96 bg-gray-50 dark:bg-gray-900/50">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <SparklesIcon className="w-12 h-12 mb-3 text-gray-400" />
                <p className="mb-4 text-gray-600 dark:text-gray-400">
                  Hi! I'm your AI learning assistant. How can I help you today?
                </p>

                {/* Suggestions - Using constant instead of state */}
                <div className="w-full space-y-2">
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    Try asking:
                  </p>
                  {SUGGESTIONS.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full p-2 text-sm text-left transition-colors bg-white border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-gray-600"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => (
                  <MessageBubble key={index} msg={msg} />
                ))}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-200 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-gray-100 border-0 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white disabled:opacity-50"
              />
              <button
                onClick={sendMessage}
                disabled={!message.trim() || isLoading}
                className={`
                  p-2 rounded-lg transition-all duration-200
                  ${
                    message.trim() && !isLoading
                      ? "bg-blue-600 text-white hover:bg-blue-700 hover:scale-105"
                      : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                  }
                `}
              >
                {isLoading ? (
                  <ArrowPathIcon className="w-5 h-5 animate-spin" />
                ) : (
                  <PaperAirplaneIcon className="w-5 h-5 rotate-90" />
                )}
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Powered by AI • May make mistakes
            </p>
          </div>
        </div>
      )}
    </>
  );
}
