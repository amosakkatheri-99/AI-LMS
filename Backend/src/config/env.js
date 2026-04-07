// src/config/env.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from the root directory (2 levels up from this file)
dotenv.config({
  path: path.join(__dirname, "../../.env"),
  debug: true,
});

// Log to see if env loaded
console.log("Loading .env from:", path.join(__dirname, "../../.env"));
console.log("MONGO_URI exists?", !!process.env.MONGO_URI);

const env = {
  // MongoDB
  MONGO_URI: process.env.MONGO_URI,

  // JWT
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES: process.env.JWT_EXPIRES || "7d",

  // Server
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",

  // Client
  FRONTEND_URL:
    process.env.CLIENT_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:3000",

  // OpenAI
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,

  // Bcrypt
  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS || "10"),
};

// Validate required env vars
if (!env.MONGO_URI) {
  console.error("❌ MONGO_URI is not defined in environment variables");
  console.error("Current directory:", process.cwd());
  console.error("Please check your .env file location");
  process.exit(1);
}

export default env;
