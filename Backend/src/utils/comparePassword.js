import bcrypt from "bcryptjs";

export const comparePassword = async (password, hash) => {
  try {
    if (!password || !hash) {
      console.error("Missing password or hash for comparison");
      return false; // Return false instead of throwing error
    }

    const isMatch = await bcrypt.compare(password, hash);
    console.log("Password comparison result:", isMatch); // Add this for debugging
    return isMatch;
  } catch (error) {
    console.error("Password comparison error:", error.message);
    return false; // Return false on error
  }
};
