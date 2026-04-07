import Assignment from "./assignment.model.js";
import { ASSIGNMENT_STATUS } from "../../utils/constants.js";
export const createAssignment = async (data) => {
  try {
    console.log(
      "Creating assignment with data:",
      JSON.stringify(data, null, 2)
    );

    // Create assignment with validation
    const assignment = new Assignment(data);

    // Save with explicit error handling
    const savedAssignment = await assignment.save();

    console.log("✅ Assignment saved successfully:", savedAssignment._id);

    // Populate and return
    return await Assignment.findById(savedAssignment._id)
      .populate("createdBy", "name email")
      .populate("course", "title");
  } catch (error) {
    console.error("❌ Create assignment error:", error.message);
    console.error("Error name:", error.name);
    console.error("Error stack:", error.stack);

    // Throw with user-friendly message
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      throw new Error(`Validation failed: ${messages.join(", ")}`);
    }

    throw error;
  }
};

export const getAssignmentsByCourse = async (courseId, options = {}) => {
  try {
    console.log("Searching for course:", courseId);

    const { page, limit, status } = options;

    const query = { course: courseId };
    if (status) query.status = status;

    // Pagination
    if (page && limit) {
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      const [assignments, total] = await Promise.all([
        Assignment.find(query)
          .populate("createdBy", "name email")
          .populate("course", "title")
          .skip(skip)
          .limit(limitNum)
          .sort({ dueDate: 1, createdAt: -1 }),
        Assignment.countDocuments(query),
      ]);

      console.log("Found:", assignments.length, "assignments");

      return {
        assignments,
        total,
        page: pageNum,
        limit: limitNum,
        pagination: true,
      };
    }

    // No pagination
    const assignments = await Assignment.find(query)
      .populate("createdBy", "name email")
      .populate("course", "title")
      .sort({ dueDate: 1, createdAt: -1 });

    console.log("Found:", assignments.length, "assignments");

    return assignments;
  } catch (error) {
    console.error("Get assignments error:", error.message);
    throw error;
  }
};

export const getAssignmentById = async (id) => {
  try {
    return await Assignment.findById(id)
      .populate("createdBy", "name email")
      .populate("course", "title instructor")
      .populate({
        path: "submissions",
        populate: {
          path: "student",
          select: "name email",
        },
      });
  } catch (error) {
    console.error("Get assignment by id error:", error.message);
    throw error;
  }
};

export const updateAssignment = async (id, updateData) => {
  try {
    // Remove fields that shouldn't be updated directly
    const { createdBy, course, ...safeData } = updateData;

    return await Assignment.findByIdAndUpdate(
      id,
      { $set: safeData },
      { new: true, runValidators: true }
    )
      .populate("createdBy", "name email")
      .populate("course", "title");
  } catch (error) {
    console.error("Update assignment error:", error.message);
    throw error;
  }
};

export const deleteAssignment = async (id) => {
  try {
    return await Assignment.findByIdAndDelete(id);
  } catch (error) {
    console.error("Delete assignment error:", error.message);
    throw error;
  }
};

export const getAllAssignments = async (options = {}) => {
  try {
    const { page, limit, courseId, status } = options;

    const query = {};
    if (courseId) query.course = courseId;
    if (status) query.status = status;

    if (page && limit) {
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      const [assignments, total] = await Promise.all([
        Assignment.find(query)
          .populate("createdBy", "name email")
          .populate("course", "title")
          .skip(skip)
          .limit(limitNum)
          .sort({ createdAt: -1 }),
        Assignment.countDocuments(query),
      ]);

      return {
        assignments,
        total,
        page: pageNum,
        limit: limitNum,
        pagination: true,
      };
    }

    return await Assignment.find(query)
      .populate("createdBy", "name email")
      .populate("course", "title")
      .sort({ createdAt: -1 });
  } catch (error) {
    console.error("Get all assignments error:", error.message);
    throw error;
  }
};

export const togglePublish = async (id, isPublished) => {
  try {
    return await Assignment.findByIdAndUpdate(
      id,
      { $set: { isPublished } },
      { new: true }
    );
  } catch (error) {
    console.error("Toggle publish error:", error.message);
    throw error;
  }
};

export const getAssignmentStats = async (courseId) => {
  try {
    const query = courseId ? { course: courseId } : {};

    const [total, pending, active, completed] = await Promise.all([
      Assignment.countDocuments(query),
      Assignment.countDocuments({
        ...query,
        status: ASSIGNMENT_STATUS.PENDING,
      }),
      Assignment.countDocuments({ ...query, status: ASSIGNMENT_STATUS.ACTIVE }),
      Assignment.countDocuments({
        ...query,
        status: ASSIGNMENT_STATUS.COMPLETED,
      }),
    ]);

    return {
      total,
      pending,
      active,
      completed,
    };
  } catch (error) {
    console.error("Get assignment stats error:", error.message);
    throw error;
  }
};

// Note: The dead code from your original file is removed
// console.log("Course creator:", course.createdBy.toString());
// console.log("Logged in user:", req.user._id.toString());
