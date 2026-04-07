import { useState, useEffect, useRef } from "react";
import { askAI, getChatHistory, deleteChatSession } from "../../api/chatbotApi";
import { useAuth } from "../../hooks/useAuth";
import API from "../../api/axios";
import {
  Send,
  Bot,
  User,
  Sparkles,
  Trash2,
  RefreshCw,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  FileText,
  Calendar,
  HelpCircle,
  X,
  Download,
  Share2,
  MoreVertical,
  MessageSquare,
  Plus,
  Search,
  Filter,
  Upload,
  File,
  Loader2,
} from "lucide-react";
import { formatDateTime } from "../../utils/helper";
import { showToast } from "../../utils/toast";

export default function Chatbot() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [likedMessages, setLikedMessages] = useState({});
  const [typing, setTyping] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [analyzingAssignment, setAnalyzingAssignment] = useState(false);
  const fileInputRef = useRef(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Suggestions for the chatbot
  const suggestions = [
    "What courses are available?",
    "Help me with my assignment",
    "Explain machine learning concepts",
    "Study tips for exams",
    "How to improve my grades?",
    "Recommend learning resources",
    "Analyze my code for improvement",
    "Quiz me on Python basics",
  ];

  useEffect(() => {
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadChatHistory = async () => {
    try {
      const res = await getChatHistory();
      if (res.data?.sessions) {
        setSessions(res.data.sessions);
      }
    } catch (error) {
      console.error("Error loading chat history:", error);
    }
  };

  const loadSession = async (selectedSessionId) => {
    try {
      const res = await getChatHistory({ sessionId: selectedSessionId });
      if (res.data?.messages) {
        setMessages(res.data.messages);
        setSessionId(selectedSessionId);
        showToast.success("Chat session loaded");
      } else if (res.messages) {
        setMessages(res.messages);
        setSessionId(selectedSessionId);
        showToast.success("Chat session loaded");
      } else {
        showToast.error("Failed to load session messages");
      }
    } catch (error) {
      console.error("Error loading session:", error);
      showToast.error("Failed to load chat session");
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input.trim();
    setInput("");
    setLoading(true);
    setTyping(true);

    try {
      // FIX: Send the question directly, not wrapped in an object
      const response = await askAI(currentInput); // ← Send just the string, not an object

      setTyping(false);

      const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content:
          response.answer || response.data?.answer || "No response received", // Backend returns 'answer'
        timestamp: new Date(),
        suggestions: response.suggestions,
        sources: response.sources,
        codeAnalysis: response.codeAnalysis,
        quizResults: response.quizResults,
      };

      setMessages((prev) => [...prev, aiMessage]);

      const newSessionId = response.sessionId;
      if (newSessionId && !sessionId) {
        setSessionId(newSessionId);
        await loadChatHistory();
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setTyping(false);

      const errorMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content:
          error.response?.data?.message ||
          "I'm having trouble connecting. Please try again.",
        timestamp: new Date(),
        isError: true,
      };

      setMessages((prev) => [...prev, errorMessage]);
      showToast.error(
        error.response?.data?.message || "Failed to get response"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast.error("File size must be less than 10MB");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", file.name);
    formData.append("assignmentId", `assignment_${Date.now()}`);

    setUploadingFile(true);
    setAnalyzingAssignment(true);

    try {
      // Add user message about uploading file
      const userMessage = {
        id: Date.now(),
        role: "user",
        content: `I'm uploading a file for analysis: ${file.name}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);

      // Upload and analyze the file
      const response = await API.post("/ai/analyze-assignment", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const analysis = response.data;

      // Create AI response with analysis
      const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: generateAnalysisMessage(analysis),
        timestamp: new Date(),
        codeAnalysis: analysis.codeAnalysis,
        score: analysis.score,
        suggestions: analysis.suggestions,
        weakTopics: analysis.weakTopics,
        isAnalysis: true,
      };

      setMessages((prev) => [...prev, aiMessage]);
      showToast.success("Assignment analyzed successfully!");
    } catch (error) {
      console.error("Error analyzing file:", error);
      const errorMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: "Sorry, I couldn't analyze your file. Please try again.",
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
      showToast.error(error.response?.data?.error || "Failed to analyze file");
    } finally {
      setUploadingFile(false);
      setAnalyzingAssignment(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const generateAnalysisMessage = (analysis) => {
    const gradeEmoji = {
      excellent: "🎉",
      good: "👍",
      average: "📚",
      weak: "📖",
    };

    const emoji = gradeEmoji[analysis.grade?.toLowerCase()] || "🤖";

    return `${emoji} **Assignment Analysis Complete!**

**Score:** ${analysis.score}%
**Grade:** ${analysis.grade || "Needs Review"}

**Feedback:**
${
  analysis.detailedFeedback ||
  analysis.feedback ||
  "No detailed feedback available"
}

**Areas to Improve:**
${
  analysis.weakTopics?.map((topic) => `• ${topic}`).join("\n") ||
  "• Review fundamentals"
}

${
  analysis.suggestions?.length
    ? `**Suggestions:**
${analysis.suggestions.map((s) => `• ${s}`).join("\n")}`
    : ""
}`;
  };

  const handleAnalyzeQuiz = async (quizData) => {
    try {
      setAnalyzingAssignment(true);
      const response = await API.post("/ai/analyze-quiz", {
        quizData: quizData.questions,
        answers: quizData.answers,
      });

      const results = response.data;

      const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: `📊 **Quiz Results!**

**Score:** ${results.score}%
**Performance:** ${results.performance}

**Feedback:**
${results.feedback}

**Weak Topics:**
${
  results.weak_topics?.map((topic) => `• ${topic.topic || topic}`).join("\n") ||
  "• None identified"
}

Keep practicing to improve your understanding! 🚀`,
        timestamp: new Date(),
        quizResults: results,
        isAnalysis: true,
      };

      setMessages((prev) => [...prev, aiMessage]);
      showToast.success("Quiz analyzed successfully!");
    } catch (error) {
      console.error("Error analyzing quiz:", error);
      showToast.error("Failed to analyze quiz");
    } finally {
      setAnalyzingAssignment(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setSessionId(null);
    setInput("");
    inputRef.current?.focus();
    showToast.info("New chat started");
  };

  const handleClearChat = async () => {
    if (sessionId) {
      try {
        await deleteChatSession(sessionId);
        setMessages([]);
        setSessionId(null);
        showToast.success("Chat cleared");
        await loadChatHistory();
      } catch (error) {
        console.error("Error clearing chat:", error);
        if (error.status === 404) {
          setMessages([]);
          setSessionId(null);
          showToast.info("Chat cleared (session was not found on server)");
          await loadChatHistory();
        } else if (error.status === 401) {
          showToast.error("Please login again");
        } else {
          showToast.error(
            error.message || "Failed to clear chat. Please try again."
          );
        }
      }
    } else {
      setMessages([]);
      showToast.info("Local messages cleared");
    }
  };

  const handleCopyMessage = (content, messageId) => {
    navigator.clipboard.writeText(content);
    setCopiedId(messageId);
    setTimeout(() => setCopiedId(null), 2000);
    showToast.success("Copied to clipboard");
  };

  const handleFeedback = (messageId, type) => {
    setLikedMessages((prev) => ({
      ...prev,
      [messageId]: type,
    }));
    showToast.success(
      `Thanks for your ${type === "like" ? "positive" : "feedback"}!`
    );
  };

  const handleSuggestionClick = (suggestion) => {
    setInput(suggestion);
    inputRef.current?.focus();
  };

  const MessageBubble = ({ message }) => {
    const isUser = message.role === "user";

    return (
      <div
        className={`flex ${
          isUser ? "justify-end" : "justify-start"
        } mb-4 group`}
      >
        <div
          className={`flex max-w-[80%] ${
            isUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <div className={`flex-shrink-0 ${isUser ? "ml-3" : "mr-3"}`}>
            {isUser ? (
              <div className="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-br from-blue-600 to-indigo-600">
                <User className="w-4 h-4 text-white" />
              </div>
            ) : (
              <div className="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-br from-purple-600 to-pink-600">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div
              className={`
                rounded-2xl px-4 py-3 shadow-sm
                ${
                  isUser
                    ? "bg-blue-600 text-white rounded-br-none"
                    : message.isError
                    ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-bl-none border border-red-200 dark:border-red-800"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none"
                }
              `}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {message.content}
              </p>

              {message.codeAnalysis && (
                <div className="p-3 mt-3 text-xs bg-white rounded-lg dark:bg-gray-800">
                  <p className="mb-2 font-semibold">Code Analysis Details:</p>
                  <p>Lines of code: {message.codeAnalysis.lines_of_code}</p>
                  <p>Functions: {message.codeAnalysis.functions_count}</p>
                  <p>Classes: {message.codeAnalysis.classes_count}</p>
                  <p>Complexity: {message.codeAnalysis.code_complexity}</p>
                </div>
              )}

              {!isUser && (
                <div className="flex items-center justify-end mt-2 space-x-2 transition-opacity opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() =>
                      handleCopyMessage(message.content, message.id)
                    }
                    className="p-1 transition-colors rounded hover:bg-black/10"
                    title="Copy"
                  >
                    {copiedId === message.id ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                  <button
                    onClick={() => handleFeedback(message.id, "like")}
                    className={`p-1 hover:bg-black/10 rounded transition-colors ${
                      likedMessages[message.id] === "like"
                        ? "text-green-600"
                        : ""
                    }`}
                    title="Helpful"
                  >
                    <ThumbsUp className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleFeedback(message.id, "dislike")}
                    className={`p-1 hover:bg-black/10 rounded transition-colors ${
                      likedMessages[message.id] === "dislike"
                        ? "text-red-600"
                        : ""
                    }`}
                    title="Not helpful"
                  >
                    <ThumbsDown className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <p
              className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${
                isUser ? "text-right" : "text-left"
              } px-2`}
            >
              {formatDateTime(message.timestamp)}
            </p>

            {message.sources && message.sources.length > 0 && (
              <div className="mt-2">
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                  Sources:
                </p>
                <div className="flex flex-wrap gap-2">
                  {message.sources.map((source, index) => (
                    <a
                      key={index}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 text-xs transition-colors bg-gray-200 rounded-full dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      {source.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const TypingIndicator = () => (
    <div className="flex justify-start mb-4">
      <div className="flex max-w-[80%] flex-row">
        <div className="flex-shrink-0 mr-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-br from-purple-600 to-pink-600">
            <Bot className="w-4 h-4 text-white" />
          </div>
        </div>
        <div className="px-4 py-3 bg-gray-100 rounded-bl-none dark:bg-gray-700 rounded-2xl">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-2 h-2 bg-gray-500 rounded-full dark:bg-gray-400 animate-bounce"></div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="flex h-full">
        {showSidebar && (
          <div className="flex flex-col bg-white border-r border-gray-200 w-80 dark:bg-gray-800 dark:border-gray-700">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-800 dark:text-white">
                  Chat History
                </h2>
                <button
                  onClick={handleNewChat}
                  className="p-2 text-blue-600 transition-colors rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  title="New Chat"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="relative">
                <Search className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full py-2 pr-4 text-sm bg-gray-100 border-0 rounded-lg pl-9 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              {sessions.length === 0 ? (
                <div className="py-8 text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No chat history yet
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <button
                      key={session.sessionId}
                      onClick={() => loadSession(session.sessionId)}
                      className={`w-full p-3 text-left rounded-lg transition-colors ${
                        sessionId === session.sessionId
                          ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                          : "hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <p className="mb-1 text-sm font-medium text-gray-800 truncate dark:text-white">
                        {session.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDateTime(session.lastMessageTime)}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {session.messageCount} messages
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <img
                  src={
                    user?.avatar ||
                    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                  }
                  alt={user?.name}
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate dark:text-white">
                    {user?.name || "User"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col flex-1 bg-white dark:bg-gray-800">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 lg:hidden"
              >
                <MessageSquare className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-10 h-10 shadow-lg bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800 dark:text-white">
                    AI Learning Assistant
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Powered by Advanced AI • Analyze assignments, get feedback
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".pdf,.txt,.py,.js,.java,.jsx,.html,.css"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingFile}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
                title="Upload Assignment"
              >
                {uploadingFile ? (
                  <Loader2 className="w-5 h-5 text-gray-600 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                )}
              </button>
              <button
                onClick={handleNewChat}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                title="New Chat"
              >
                <Plus className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              <button
                onClick={handleClearChat}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Clear Chat"
              >
                <Trash2 className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              <button
                onClick={() => loadChatHistory()}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto bg-gray-50 dark:bg-gray-900">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="flex items-center justify-center w-24 h-24 mb-6 shadow-xl bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl">
                  <Bot className="w-12 h-12 text-white" />
                </div>
                <h2 className="mb-3 text-2xl font-bold text-gray-800 dark:text-white">
                  Hello, {user?.name?.split(" ")[0] || "there"}! 👋
                </h2>
                <p className="max-w-md mb-8 text-gray-600 dark:text-gray-400">
                  I'm your AI learning assistant. I can help with:
                </p>
                <div className="grid max-w-2xl grid-cols-1 gap-3 mb-8 md:grid-cols-2">
                  <div className="p-4 text-left bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl">
                    <div className="flex items-center mb-2 space-x-3">
                      <File className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold">Code Analysis</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Upload your code files for detailed feedback
                    </p>
                  </div>
                  <div className="p-4 text-left bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl">
                    <div className="flex items-center mb-2 space-x-3">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold">Quiz Evaluation</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Get instant quiz results and recommendations
                    </p>
                  </div>
                </div>
                <div className="grid max-w-2xl grid-cols-1 gap-3 md:grid-cols-2">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="p-4 text-left transition-all bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl hover:shadow-md dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 group"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="p-2 transition-transform bg-blue-100 rounded-lg dark:bg-blue-900/30 group-hover:scale-110">
                          {index % 3 === 0 && (
                            <BookOpen className="w-4 h-4 text-blue-600" />
                          )}
                          {index % 3 === 1 && (
                            <FileText className="w-4 h-4 text-blue-600" />
                          )}
                          {index % 3 === 2 && (
                            <Calendar className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {suggestion}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                {typing && <TypingIndicator />}
                {analyzingAssignment && (
                  <div className="flex justify-start mb-4">
                    <div className="flex max-w-[80%] flex-row">
                      <div className="flex-shrink-0 mr-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-br from-purple-600 to-pink-600">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <div className="px-4 py-3 bg-gray-100 rounded-bl-none dark:bg-gray-700 rounded-2xl">
                        <div className="flex items-center space-x-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">
                            Analyzing your assignment...
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-end space-x-2">
              <div className="relative flex-1">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything about your learning, or upload a file for analysis..."
                  rows="1"
                  className="w-full px-4 py-3 pr-12 bg-gray-100 border-0 resize-none dark:bg-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 dark:text-white"
                  style={{ maxHeight: "150px" }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="absolute p-2 text-white transition-all duration-300 rounded-lg right-2 bottom-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs text-center text-gray-500 dark:text-gray-400">
              Upload code files (PDF, TXT, PY, JS, JAVA) for AI analysis • AI
              may make mistakes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
