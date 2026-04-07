import User from "./user.model.js";
import { ROLES, USER_STATUS } from "../../utils/constants.js";

export const getAllUsers = async (options = {}) => {
  const { page, limit, search, role, status } = options;

  // Build query
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  if (role && Object.values(ROLES).includes(role)) {
    query.role = role;
  }

  if (status && Object.values(USER_STATUS).includes(status)) {
    query.status = status;
  }

  // If pagination is requested
  if (page && limit) {
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query)
        .select("-password")
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 }),
      User.countDocuments(query),
    ]);

    return {
      users,
      total,
      page: pageNum,
      limit: limitNum,
      pagination: true,
    };
  }

  // Return all users if no pagination
  return await User.find(query).select("-password").sort({ createdAt: -1 });
};

export const getUserById = async (id) => {
  return await User.findById(id).select("-password");
};

export const updateUser = async (id, updateData) => {
  try {
    // Remove fields that shouldn't be updated directly
    const { password, role, status, ...safeData } = updateData;

    // Handle nested profile fields
    const profileFields = {};
    if (safeData.phone !== undefined) {
      profileFields["profile.phone"] = safeData.phone;
      delete safeData.phone;
    }
    if (safeData.address !== undefined) {
      profileFields["profile.address"] = safeData.address;
      delete safeData.address;
    }
    if (safeData.bio !== undefined) {
      profileFields["profile.bio"] = safeData.bio;
      delete safeData.bio;
    }
    if (safeData.dateOfBirth !== undefined) {
      profileFields["profile.dateOfBirth"] = safeData.dateOfBirth;
      delete safeData.dateOfBirth;
    }

    const updateFields = {
      $set: {
        ...safeData,
        ...profileFields,
      },
    };

    console.log("Update fields:", updateFields);

    const updatedUser = await User.findByIdAndUpdate(id, updateFields, {
      new: true,
      runValidators: true,
    }).select(
      "-password -emailVerificationToken -passwordResetToken -passwordResetExpires -__v"
    );

    return updatedUser;
  } catch (error) {
    console.error("Update user error:", error);
    throw error;
  }
};

export const deleteUser = async (id) => {
  return await User.findByIdAndDelete(id);
};

export const updateUserStatus = async (id, status) => {
  if (!Object.values(USER_STATUS).includes(status)) {
    throw new Error("Invalid status");
  }

  return await User.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true }
  ).select("-password");
};

export const getUserProfile = async (userId) => {
  try {
    const user = await User.findById(userId)
      .select(
        "-password -emailVerificationToken -passwordResetToken -passwordResetExpires -__v"
      )
      .lean();

    if (!user) {
      throw new Error("User not found");
    }

    // Ensure profile object exists with all fields
    if (!user.profile) {
      user.profile = {
        phone: "",
        address: "",
        bio: "",
        dateOfBirth: null,
        avatar: null,
      };
    } else {
      // Ensure all profile fields exist
      user.profile.phone = user.profile.phone || "";
      user.profile.address = user.profile.address || "";
      user.profile.bio = user.profile.bio || "";
      user.profile.dateOfBirth = user.profile.dateOfBirth || null;
      user.profile.avatar = user.profile.avatar || null;
    }

    return user;
  } catch (error) {
    console.error("Get user profile error:", error);
    throw error;
  }
};

export const getUsersByRole = async (role) => {
  return await User.find({ role }).select("-password");
};

export const searchUsers = async (searchTerm) => {
  return await User.find({
    $or: [
      { name: { $regex: searchTerm, $options: "i" } },
      { email: { $regex: searchTerm, $options: "i" } },
    ],
  })
    .select("-password")
    .limit(20);
};
