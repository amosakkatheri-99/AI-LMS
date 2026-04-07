import mongoose from "mongoose";
import dotenv from "dotenv";
import Course from "../src/modules/course/course.model.js";
import User from "../src/modules/user/user.model.js";

dotenv.config();

const seedCourses = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Find an instructor (or create one)
    let instructor = await User.findOne({ role: "instructor" });

    if (!instructor) {
      // Create a sample instructor
      instructor = await User.create({
        name: "John Instructor",
        email: "instructor@example.com",
        password: "$2a$10$something", // You'd need a hashed password
        role: "instructor",
        status: "active",
      });
    }

    // Sample courses with YouTube playlists
    const courses = [
      {
        title: "Complete Web Development Bootcamp 2026",
        description:
          "Learn HTML, CSS, JavaScript, React, Node.js and more. Build 15+ projects and become a full-stack developer.",
        shortDescription:
          "Become a full-stack developer with this comprehensive course",
        category: "technology",
        level: "beginner",
        duration: "12 weeks",
        price: 49.99,
        language: "English",
        instructor: instructor._id,
        videoSource: "youtube",
        youtubePlaylistId: "PLillGF-RfqbYeckUaD1z6nviTp31GLZ8D", // Traversy Media Web Dev Playlist
        learningObjectives: [
          "Build responsive websites with HTML5 and CSS3",
          "Master JavaScript and ES6+ features",
          "Create dynamic web applications with React",
          "Build RESTful APIs with Node.js and Express",
          "Work with databases using MongoDB",
          "Deploy applications to production",
        ],
        prerequisites: [
          "Basic computer skills",
          "No prior coding experience required",
        ],
        tags: ["web development", "javascript", "react", "nodejs", "fullstack"],
        status: "published",
        enrolledCount: 1250,
        rating: 4.8,
      },
      {
        title: "Machine Learning A-Z™: Hands-On Python & R",
        description:
          "Learn to create Machine Learning algorithms in Python and R. Includes data science projects, templates, and practical examples.",
        shortDescription: "Master machine learning with practical projects",
        category: "data-science",
        level: "intermediate",
        duration: "10 weeks",
        price: 59.99,
        language: "English",
        instructor: instructor._id,
        videoSource: "youtube",
        youtubePlaylistId: "PLQVvvaa0QuDfKTOs3Keq_kaG2P55YRn5v", // sentdex ML Playlist
        learningObjectives: [
          "Understand machine learning concepts and algorithms",
          "Implement regression, classification, and clustering",
          "Work with Python and R for data science",
          "Build neural networks with TensorFlow",
          "Create recommendation systems",
          "Deploy ML models to production",
        ],
        prerequisites: [
          "Basic Python knowledge",
          "Basic statistics understanding",
        ],
        tags: ["machine learning", "python", "data science", "ai"],
        status: "published",
        enrolledCount: 890,
        rating: 4.7,
      },
      {
        title: "UI/UX Design Masterclass",
        description:
          "Learn UI/UX design from scratch. Master Figma, create stunning interfaces, and build a professional portfolio.",
        shortDescription: "Become a professional UI/UX designer",
        category: "design",
        level: "beginner",
        duration: "8 weeks",
        price: 39.99,
        language: "English",
        instructor: instructor._id,
        videoSource: "youtube",
        youtubePlaylistId: "PLgGB5A6-hKAazNXp7gLQ4S-A5mW8P6PzN", // DesignCourse Playlist
        learningObjectives: [
          "Master Figma for UI/UX design",
          "Understand user research and wireframing",
          "Create interactive prototypes",
          "Design responsive web and mobile interfaces",
          "Build a professional portfolio",
          "Learn design thinking methodology",
        ],
        prerequisites: [
          "No design experience required",
          "Passion for creating beautiful interfaces",
        ],
        tags: ["ui/ux", "design", "figma", "prototyping"],
        status: "published",
        enrolledCount: 670,
        rating: 4.9,
      },
      {
        title: "Digital Marketing & SEO 2026",
        description:
          "Master digital marketing, SEO, social media, Google Ads, and Facebook Ads. Grow your business or career.",
        shortDescription: "Complete digital marketing course",
        category: "marketing",
        level: "beginner",
        duration: "6 weeks",
        price: 29.99,
        language: "English",
        instructor: instructor._id,
        videoSource: "youtube",
        youtubePlaylistId: "PLo3w8EB99pqLE8nK3KvRg3YVK3m7K8z7R", // Neil Patel Marketing Playlist
        learningObjectives: [
          "Master SEO and keyword research",
          "Create effective social media strategies",
          "Run Google Ads and Facebook Ads campaigns",
          "Analyze data with Google Analytics",
          "Build email marketing funnels",
          "Create content marketing strategies",
        ],
        prerequisites: ["No marketing experience required"],
        tags: ["marketing", "seo", "social media", "google ads"],
        status: "published",
        enrolledCount: 450,
        rating: 4.6,
      },
      {
        title: "Python for Data Science and Machine Learning",
        description:
          "Learn Python for data science, including NumPy, Pandas, Matplotlib, Scikit-Learn, and TensorFlow.",
        shortDescription: "Master Python for data science",
        category: "data-science",
        level: "intermediate",
        duration: "10 weeks",
        price: 54.99,
        language: "English",
        instructor: instructor._id,
        videoSource: "youtube",
        youtubeVideoIds: [
          "pJ9hN0l_0vY",
          "gDnW7L5LQwE",
          "X9B9T0zJ5zQ",
          "k1fL7mW5rJ8",
          "s9z5y8v2q3w",
        ],
        learningObjectives: [
          "Master Python programming",
          "Work with NumPy and Pandas",
          "Create data visualizations with Matplotlib",
          "Build machine learning models with Scikit-Learn",
          "Introduction to deep learning with TensorFlow",
        ],
        prerequisites: [
          "Basic programming knowledge",
          "Basic math understanding",
        ],
        tags: ["python", "data science", "machine learning", "pandas"],
        status: "published",
        enrolledCount: 780,
        rating: 4.7,
      },
      {
        title: "React Native - Build Mobile Apps",
        description:
          "Learn React Native to build iOS and Android apps. Includes hooks, navigation, state management, and Firebase.",
        shortDescription: "Build cross-platform mobile apps",
        category: "technology",
        level: "intermediate",
        duration: "8 weeks",
        price: 44.99,
        language: "English",
        instructor: instructor._id,
        videoSource: "youtube",
        youtubePlaylistId: "PL6gx4Cwl9DGBuKtLgPR_zWYnrwv-JllpA", // The Net Ninja React Native
        learningObjectives: [
          "Build iOS and Android apps with one codebase",
          "Master React Native components and hooks",
          "Implement navigation and state management",
          "Connect to Firebase backend",
          "Publish apps to App Store and Play Store",
        ],
        prerequisites: ["Basic React knowledge", "JavaScript ES6 experience"],
        tags: ["react native", "mobile", "ios", "android", "javascript"],
        status: "published",
        enrolledCount: 560,
        rating: 4.8,
      },
    ];

    await Course.deleteMany({}); // Clear existing courses
    await Course.insertMany(courses);

    console.log("Sample courses created successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding courses:", error);
    process.exit(1);
  }
};

seedCourses();
