import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HelpCircle,
  ArrowLeft,
  Search,
  ChevronDown,
  MessageCircle,
  FileText,
  Video,
  Home,
  BookOpen,
  User,
  Activity,
  Mail,
  Send,
  X,
  CheckCircle,
} from "lucide-react";

const HelpPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const helpCategories = [
    { id: "all", name: "All Topics", icon: HelpCircle, color: "blue" },
    {
      id: "getting-started",
      name: "Getting Started",
      icon: Home,
      color: "green",
    },
    {
      id: "courses",
      name: "Courses & Learning",
      icon: BookOpen,
      color: "purple",
    },
    { id: "assignments", name: "Assignments", icon: FileText, color: "orange" },
    { id: "account", name: "Account & Settings", icon: User, color: "indigo" },
    { id: "technical", name: "Technical Issues", icon: Activity, color: "red" },
  ];

  const faqs = [
    {
      id: 1,
      category: "getting-started",
      question: "How do I get started with the LMS?",
      answer:
        "To get started, log in with your credentials, explore the dashboard, and check the 'Courses' section to enroll in available courses. You can also watch the tutorial videos in the 'Getting Started' guide.",
    },
    {
      id: 2,
      category: "getting-started",
      question: "How do I reset my password?",
      answer:
        "Click on 'Forgot Password' on the login page, enter your email address, and follow the instructions sent to your email to reset your password.",
    },
    {
      id: 3,
      category: "courses",
      question: "How do I enroll in a course?",
      answer:
        "Navigate to the 'Courses' section, browse available courses, click on the course you're interested in, and click the 'Enroll' button.",
    },
    {
      id: 4,
      category: "courses",
      question: "Can I track my course progress?",
      answer:
        "Yes! Your progress is automatically tracked. You can see your completion percentage on the course card and detailed progress in the course dashboard.",
    },
    {
      id: 5,
      category: "assignments",
      question: "How do I submit an assignment?",
      answer:
        "Go to the 'Assignments' section, select the assignment you want to submit, upload your file, and click 'Submit Assignment'. You'll receive a confirmation email.",
    },
    {
      id: 6,
      category: "assignments",
      question: "How do I get feedback on my assignments?",
      answer:
        "Once your assignment is graded, you'll receive a notification. You can view feedback in the 'Assignments' section under 'Graded Assignments'.",
    },
    {
      id: 7,
      category: "account",
      question: "How do I update my profile information?",
      answer:
        "Click on your profile picture in the top right corner, select 'Settings', and you can edit your personal information, change your password, and manage notification preferences.",
    },
    {
      id: 8,
      category: "account",
      question: "How do I change my notification settings?",
      answer:
        "Go to Settings > Notifications. There you can customize email notifications, assignment reminders, course updates, and marketing preferences.",
    },
    {
      id: 9,
      category: "technical",
      question: "What browsers are supported?",
      answer:
        "We support the latest versions of Chrome, Firefox, Safari, and Edge. For the best experience, we recommend using Chrome.",
    },
    {
      id: 10,
      category: "technical",
      question: "What should I do if I encounter a technical issue?",
      answer:
        "First, try refreshing the page. If the issue persists, clear your browser cache or try a different browser. You can also submit a support ticket below.",
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSubmitTicket = (e) => {
    e.preventDefault();
    console.log("Support ticket submitted:", {
      subject: ticketSubject,
      message: ticketMessage,
    });
    setShowSuccess(true);
    setTicketSubject("");
    setTicketMessage("");
    setShowTicketForm(false);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="px-6 py-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center space-x-2 text-gray-600 transition-colors hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl px-6 py-8 mx-auto">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <div className="inline-flex p-3 mb-4 bg-blue-100 rounded-full dark:bg-blue-900/30">
            <HelpCircle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
            How can we help you?
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Find answers, get support, and learn how to make the most of your
            learning experience
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search
              className="absolute text-gray-400 transform -translate-y-1/2 left-4 top-1/2"
              size={20}
            />
            <input
              type="text"
              placeholder="Search for help articles, guides, and FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-3 pl-12 pr-4 transition-all bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {helpCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center px-4 py-2 space-x-2 rounded-lg transition-all ${
                activeCategory === category.id
                  ? `bg-${category.color}-600 text-white shadow-md transform scale-105`
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
              }`}
            >
              <category.icon size={18} />
              <span>{category.name}</span>
            </button>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="overflow-hidden transition-all bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 hover:shadow-md"
              >
                <button
                  onClick={() =>
                    setExpandedFaq(expandedFaq === faq.id ? null : faq.id)
                  }
                  className="flex items-center justify-between w-full px-6 py-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <span className="font-medium text-gray-800 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-gray-500 transition-transform duration-300 ${
                      expandedFaq === faq.id ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {expandedFaq === faq.id && (
                  <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                    <p className="text-gray-600 dark:text-gray-400">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Support Ticket Section */}
        <div className="p-6 mb-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl">
          <div className="mb-4 text-center">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
              Still need help?
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Our support team is here to assist you 24/7
            </p>
          </div>
          {!showTicketForm ? (
            <div className="text-center">
              <button
                onClick={() => setShowTicketForm(true)}
                className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg"
              >
                Submit a Support Ticket
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitTicket} className="max-w-xl mx-auto">
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Subject"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-4">
                <textarea
                  rows={4}
                  placeholder="Describe your issue in detail..."
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowTicketForm(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-gray-400 dark:border-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center px-4 py-2 space-x-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  <Send size={16} />
                  <span>Submit Ticket</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Success Toast */}
        {showSuccess && (
          <div className="fixed flex items-center px-4 py-2 space-x-2 text-white bg-green-600 rounded-lg shadow-lg bottom-4 right-4 animate-fade-in-up">
            <CheckCircle size={18} />
            <span>Support ticket submitted successfully!</span>
          </div>
        )}

        {/* Resources Section */}
        <div>
          <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
            Helpful Resources
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <a
              href="#"
              className="block p-4 transition-all bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg hover:transform hover:scale-105"
            >
              <FileText className="w-8 h-8 mb-2 text-blue-600" />
              <h3 className="mb-1 font-semibold text-gray-800 dark:text-white">
                User Guide
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Complete documentation for the LMS
              </p>
            </a>
            <a
              href="#"
              className="block p-4 transition-all bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg hover:transform hover:scale-105"
            >
              <Video className="w-8 h-8 mb-2 text-blue-600" />
              <h3 className="mb-1 font-semibold text-gray-800 dark:text-white">
                Video Tutorials
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Watch step-by-step video guides
              </p>
            </a>
            <a
              href="#"
              className="block p-4 transition-all bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg hover:transform hover:scale-105"
            >
              <MessageCircle className="w-8 h-8 mb-2 text-blue-600" />
              <h3 className="mb-1 font-semibold text-gray-800 dark:text-white">
                Community Forum
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Connect with other learners
              </p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
