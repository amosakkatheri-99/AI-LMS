import fs from "fs";
import Assignment from "../assignment/assignment.model.js";
import Submission from "../assignment/submission.model.js";

export const analyzeAssignment = async (req, res) => {
  try {
    const { assignmentId, title, courseId } = req.body;
    const userId = req.user._id;

    console.log("🤖 AI Analysis Request:", {
      assignmentId,
      title,
      courseId,
      userId,
    });

    if (!req.file) {
      return res.status(400).json({ message: "No file provided for analysis" });
    }

    // Check if submission exists
    const submission = await Submission.findOne({
      assignment: assignmentId,
      student: userId,
    });

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    // Simulated AI analysis
    const analysis = {
      score: 85,
      grade: "B+",
      correctness: "Good understanding of core concepts",
      conceptCoverage: 80,
      weakTopics: ["Advanced concepts", "Optimization"],
      missingTopics: ["Testing", "Deployment"],
      suggestions: ["Review advanced topics", "Add unit tests"],
      detailedFeedback: "Good work! Keep practicing.",
      analyzedAt: new Date().toISOString(),
    };

    // Save to submission
    submission.aiAnalysis = analysis;
    await submission.save();

    // Clean up file
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(200).json(analysis);
  } catch (error) {
    console.error("AI Analysis Error:", error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({
      message: "AI analysis failed",
      error: error.message,
    });
  }
};
