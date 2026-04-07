import Course from "./course.model.js";

export const createCourse = async (data, instructorId) => {
  try {
    const course = await Course.create({
      ...data,
      instructor: instructorId, // 🔥 MUST match schema
    });

    return await Course.findById(course._id)
      .populate("instructor", "name email")
      .populate("students", "name email");
  } catch (error) {
    console.error("Create course error:", error.message);
    throw error;
  }
};

export const getAllCourses = async () => {
  try {
    return await Course.find()
      .populate("instructor", "name email")
      .populate("students", "name email")
      .sort({ createdAt: -1 });
  } catch (error) {
    console.error("Get all courses error:", error.message);
    throw error;
  }
};

export const getCourseById = async (id) => {
  try {
    return await Course.findById(id)
      .populate("instructor", "name email")
      .populate("students", "name email");
  } catch (error) {
    console.error("Get course by id error:", error.message);
    throw error;
  }
};

export const updateCourse = async (id, data) => {
  try {
    return await Course.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    })
      .populate("instructor", "name email")
      .populate("students", "name email");
  } catch (error) {
    console.error("Update course error:", error.message);
    throw error;
  }
};

export const deleteCourse = async (id) => {
  try {
    return await Course.findByIdAndDelete(id);
  } catch (error) {
    console.error("Delete course error:", error.message);
    throw error;
  }
};

// Additional helpful methods
export const enrollStudent = async (courseId, studentId) => {
  try {
    const course = await Course.findByIdAndUpdate(
      courseId,
      { $addToSet: { students: studentId } }, // $addToSet prevents duplicates
      { new: true }
    );
    return course;
  } catch (error) {
    console.error("Enroll student error:", error.message);
    throw error;
  }
};

export const unenrollStudent = async (courseId, studentId) => {
  try {
    const course = await Course.findByIdAndUpdate(
      courseId,
      { $pull: { students: studentId } },
      { new: true }
    );
    return course;
  } catch (error) {
    console.error("Unenroll student error:", error.message);
    throw error;
  }
};
