import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant", "system"],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const chatSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      default: "New Chat",
    },
    messages: [messageSchema],
    context: {
      courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
      assignmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Assignment",
      },
    },
    metadata: {
      tokenCount: {
        type: Number,
        default: 0,
      },
      messageCount: {
        type: Number,
        default: 0,
      },
      feedback: {
        rating: Number,
        comment: String,
        givenAt: Date,
      },
    },
    status: {
      type: String,
      enum: ["active", "archived", "deleted"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

chatSessionSchema.index({ user: 1, updatedAt: -1 });

// ✅ FIXED pre-save
chatSessionSchema.pre("save", function () {
  if (this.isModified("messages")) {
    this.metadata.messageCount = this.messages.length;

    const allContent = this.messages.map((m) => m.content).join(" ");
    this.metadata.tokenCount = Math.ceil(allContent.length / 4);
  }
});

chatSessionSchema.methods.addMessage = function (role, content) {
  this.messages.push({
    role,
    content,
    timestamp: new Date(),
  });
  return this;
};

chatSessionSchema.methods.getConversationHistory = function (limit = 10) {
  return this.messages.slice(-limit).map((m) => ({
    role: m.role,
    content: m.content,
  }));
};

const ChatSession = mongoose.model("ChatSession", chatSessionSchema);

export default ChatSession;
