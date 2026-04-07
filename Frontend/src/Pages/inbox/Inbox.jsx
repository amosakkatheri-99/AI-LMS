import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  Search,
  Send,
  Paperclip,
  Image,
  X,
  Edit2,
  Phone,
  Video,
  Star,
  StarOff,
  Trash2,
  Archive,
  Flag,
  MoreVertical,
  Check,
  User,
  Clock,
} from "lucide-react";

const InboxPage = () => {
  const navigate = useNavigate();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({
    to: "",
    subject: "",
    message: "",
  });
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const conversations = [
    {
      id: 1,
      name: "Dr. Sarah Johnson",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
      role: "Course Instructor",
      lastMessage:
        "Great job on your assignment! I've provided some feedback on the code structure.",
      timestamp: "2 hours ago",
      unread: true,
      online: true,
      starred: true,
    },
    {
      id: 2,
      name: "Prof. Michael Chen",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
      role: "Department Head",
      lastMessage:
        "The course materials have been updated. Please review them before the next session.",
      timestamp: "Yesterday",
      unread: false,
      online: false,
      starred: false,
    },
    {
      id: 3,
      name: "Emma Watson",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
      role: "Student",
      lastMessage:
        "Thanks for the help! I understand the concept now. Really appreciate it!",
      timestamp: "Yesterday",
      unread: false,
      online: true,
      starred: false,
    },
    {
      id: 4,
      name: "James Rodriguez",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
      role: "Teaching Assistant",
      lastMessage:
        "The next assignment will be posted tomorrow. Stay tuned for updates.",
      timestamp: "2 days ago",
      unread: true,
      online: false,
      starred: true,
    },
    {
      id: 5,
      name: "Dr. Lisa Anderson",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
      role: "Research Supervisor",
      lastMessage:
        "Your research proposal looks promising. Let's schedule a meeting to discuss.",
      timestamp: "3 days ago",
      unread: false,
      online: false,
      starred: false,
    },
  ];

  const messages = {
    1: [
      {
        id: 1,
        sender: "Dr. Sarah Johnson",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
        content:
          "Hello! I've reviewed your latest assignment. Great work overall!",
        timestamp: "10:30 AM",
        isOwn: false,
      },
      {
        id: 2,
        sender: "You",
        content:
          "Thank you! I worked really hard on it. Any suggestions for improvement?",
        timestamp: "10:35 AM",
        isOwn: true,
      },
      {
        id: 3,
        sender: "Dr. Sarah Johnson",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
        content:
          "Your code structure is good, but consider adding more comments for complex functions. Also, try to implement error handling for edge cases.",
        timestamp: "10:42 AM",
        isOwn: false,
      },
      {
        id: 4,
        sender: "You",
        content:
          "That's really helpful! I'll add more comments and error handling. Thanks!",
        timestamp: "10:45 AM",
        isOwn: true,
      },
      {
        id: 5,
        sender: "Dr. Sarah Johnson",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
        content:
          "Perfect! Let me know if you have any questions. Keep up the great work! 🚀",
        timestamp: "10:48 AM",
        isOwn: false,
      },
    ],
  };

  const filteredConversations = conversations.filter((conv) => {
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "unread" && conv.unread) ||
      (activeFilter === "starred" && conv.starred);
    const matchesSearch =
      searchQuery === "" ||
      conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filters = [
    { id: "all", name: "All Messages", icon: Mail },
    { id: "unread", name: "Unread", icon: Clock },
    { id: "starred", name: "Starred", icon: Star },
  ];

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    console.log("Sending message:", newMessage);
    setNewMessage("");
  };

  const handleComposeSend = () => {
    console.log("Sending email:", composeData);
    setShowCompose(false);
    setComposeData({ to: "", subject: "", message: "" });
  };

  const currentMessages = selectedConversation
    ? messages[selectedConversation.id] || []
    : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center justify-between px-6 py-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center space-x-2 text-gray-600 transition-colors hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
          <button
            onClick={() => setShowCompose(true)}
            className="flex items-center px-4 py-2 space-x-2 text-white transition-colors bg-blue-600 rounded-lg shadow-md hover:bg-blue-700"
          >
            <Edit2 size={16} />
            <span>Compose</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl px-6 py-8 mx-auto">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Conversation List */}
          <div className="w-full lg:w-96">
            <div className="overflow-hidden bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="relative">
                  <Search
                    className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Search messages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-2 pl-10 pr-4 bg-gray-100 border-0 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex mt-3 space-x-2">
                  {filters.map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setActiveFilter(filter.id)}
                      className={`flex items-center px-3 py-1 space-x-1 text-sm rounded-full transition-all ${
                        activeFilter === filter.id
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200"
                      }`}
                    >
                      <filter.icon size={14} />
                      <span>{filter.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-[calc(100vh-280px)] overflow-y-auto">
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`w-full p-4 text-left border-b border-gray-100 dark:border-gray-700 transition-all hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      selectedConversation?.id === conv.id
                        ? "bg-blue-50 dark:bg-blue-900/20"
                        : ""
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="relative">
                        <img
                          src={conv.avatar}
                          alt={conv.name}
                          className="object-cover w-10 h-10 rounded-full"
                        />
                        {conv.online && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full ring-2 ring-white dark:ring-gray-800"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1">
                            <p className="font-semibold text-gray-800 truncate dark:text-white">
                              {conv.name}
                            </p>
                            {conv.starred && (
                              <Star
                                size={12}
                                className="text-yellow-500 fill-yellow-500"
                              />
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            {conv.timestamp}
                          </p>
                        </div>
                        <p className="mb-1 text-xs text-gray-500">
                          {conv.role}
                        </p>
                        <p className="text-sm text-gray-600 truncate dark:text-gray-400">
                          {conv.lastMessage}
                        </p>
                      </div>
                      {conv.unread && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Message Thread */}
          <div className="flex-1">
            {selectedConversation ? (
              <div className="bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 h-[calc(100vh-200px)] flex flex-col">
                {/* Conversation Header */}
                <div className="flex items-center p-4 space-x-3 border-b border-gray-200 dark:border-gray-700">
                  <img
                    src={selectedConversation.avatar}
                    alt={selectedConversation.name}
                    className="object-cover w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-800 dark:text-white">
                        {selectedConversation.name}
                      </h3>
                      {selectedConversation.online && (
                        <span className="text-xs text-green-600">● Online</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {selectedConversation.role}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button className="p-2 text-gray-600 transition-colors rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <Star size={18} />
                    </button>
                    <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <Phone size={18} />
                    </button>
                    <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <Video size={18} />
                    </button>
                    <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <MoreVertical size={18} />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                  {currentMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.isOwn ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[70%] ${
                          msg.isOwn ? "items-end" : "items-start"
                        }`}
                      >
                        {!msg.isOwn && (
                          <div className="flex items-center mb-1 space-x-2">
                            <img
                              src={msg.avatar}
                              alt={msg.sender}
                              className="w-6 h-6 rounded-full"
                            />
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                              {msg.sender}
                            </span>
                          </div>
                        )}
                        <div
                          className={`p-3 rounded-2xl ${
                            msg.isOwn
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                        </div>
                        <p
                          className={`text-xs text-gray-500 mt-1 ${
                            msg.isOwn ? "text-right" : "text-left"
                          }`}
                        >
                          {msg.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-600 transition-colors rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <Paperclip size={18} />
                    </button>
                    <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <Image size={18} />
                    </button>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleSendMessage()
                      }
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 bg-gray-100 border-0 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleSendMessage}
                      className="p-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 h-[calc(100vh-200px)] flex items-center justify-center">
                <div className="text-center">
                  <Mail size={48} className="mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Select a conversation
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Choose a conversation from the list to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in">
          <div className="w-full max-w-lg bg-white shadow-xl dark:bg-gray-800 rounded-xl animate-slide-up">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                New Message
              </h3>
              <button
                onClick={() => setShowCompose(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                placeholder="To:"
                value={composeData.to}
                onChange={(e) =>
                  setComposeData({ ...composeData, to: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Subject"
                value={composeData.subject}
                onChange={(e) =>
                  setComposeData({ ...composeData, subject: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                rows={6}
                placeholder="Message"
                value={composeData.message}
                onChange={(e) =>
                  setComposeData({ ...composeData, message: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end p-4 space-x-2 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setShowCompose(false)}
                className="px-4 py-2 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-gray-400 dark:border-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleComposeSend}
                className="flex items-center px-4 py-2 space-x-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                <Send size={16} />
                <span>Send Message</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InboxPage;
