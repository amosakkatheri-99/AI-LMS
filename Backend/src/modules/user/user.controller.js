import User from "./user.model.js";
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser as deleteUserService, // ✅ Rename the imported function
  updateUserStatus,
  getUserProfile,
} from "./user.service.js";
import {
  success,
  error,
  notFound,
  paginatedSuccess,
} from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../utils/constants.js";

// ============================================
// ADMIN ROUTES
// ============================================

export const getUsers = async (req, res, next) => {
  try {
    const { page, limit, search, role, status } = req.query;
    const result = await getAllUsers({ page, limit, search, role, status });

    if (result.pagination) {
      return paginatedSuccess(
        res,
        result.users,
        result.total,
        result.page,
        result.limit,
        "Users fetched successfully"
      );
    }

    return success(res, result, "Users fetched successfully");
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await getUserById(id);

    if (!user) {
      return notFound(res, "User not found");
    }

    return success(res, user, "User fetched successfully");
  } catch (error) {
    next(error);
  }
};

export const updateUserDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedUser = await updateUser(id, req.body);

    if (!updatedUser) {
      return notFound(res, "User not found");
    }

    return success(res, updatedUser, "User updated successfully");
  } catch (error) {
    next(error);
  }
};

// ✅ Now using the renamed imported function
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await deleteUserService(id); // ✅ Call the renamed service function

    if (!deleted) {
      return notFound(res, "User not found");
    }

    return success(res, null, "User deleted successfully");
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedUser = await updateUserStatus(id, status);

    if (!updatedUser) {
      return notFound(res, "User not found");
    }

    return success(res, updatedUser, `User status updated to ${status}`);
  } catch (error) {
    next(error);
  }
};

// ============================================
// PROFILE ROUTES (for logged in users)
// ============================================

export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    console.log("Fetching profile for user:", userId);

    const profile = await getUserProfile(userId);

    return success(res, profile, "Profile fetched successfully");
  } catch (error) {
    console.error("Get profile error:", error);
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const updateData = req.body;

    console.log("=== PROFILE UPDATE DEBUG ===");
    console.log("User ID:", userId);
    console.log("Update data received:", updateData);

    // Find user first to check if exists
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      console.log("User not found");
      return notFound(res, "User not found");
    }

    // Prepare update object
    const updateFields = {
      $set: {
        name: updateData.name,
        email: updateData.email,
      },
    };

    // Handle profile fields - check both flat and nested formats
    if (updateData.phone !== undefined) {
      updateFields.$set["profile.phone"] = updateData.phone;
    } else if (updateData.profile?.phone !== undefined) {
      updateFields.$set["profile.phone"] = updateData.profile.phone;
    }

    if (updateData.address !== undefined) {
      updateFields.$set["profile.address"] = updateData.address;
    } else if (updateData.profile?.address !== undefined) {
      updateFields.$set["profile.address"] = updateData.profile.address;
    }

    if (updateData.bio !== undefined) {
      updateFields.$set["profile.bio"] = updateData.bio;
    } else if (updateData.profile?.bio !== undefined) {
      updateFields.$set["profile.bio"] = updateData.profile.bio;
    }

    if (updateData.dateOfBirth !== undefined) {
      updateFields.$set["profile.dateOfBirth"] = updateData.dateOfBirth;
    } else if (updateData.profile?.dateOfBirth !== undefined) {
      updateFields.$set["profile.dateOfBirth"] = updateData.profile.dateOfBirth;
    }

    if (updateData.profile?.avatar !== undefined) {
      updateFields.$set["profile.avatar"] = updateData.profile.avatar;
    }

    console.log("Update fields:", JSON.stringify(updateFields, null, 2));

    // Update user
    const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
      new: true,
      runValidators: true,
      context: "query",
    }).select(
      "-password -emailVerificationToken -passwordResetToken -passwordResetExpires -__v"
    );

    console.log("Updated user:", updatedUser);

    if (!updatedUser) {
      console.log("Update failed - user not found after update");
      return notFound(res, "User not found");
    }

    return success(res, updatedUser, "Profile updated successfully");
  } catch (error) {
    console.error("Update profile error:", error);
    console.error("Error stack:", error.stack);
    next(error);
  }
};
