// backend/scripts/add-slug-to-courses.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend .env file
dotenv.config({ path: path.join(__dirname, "../.env") });

// Import Course model
import Course from "../models/course.model.js";

async function addSlugToCourses() {
  try {
    // Get MongoDB URI from environment or use default
    const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/lms";
    console.log(`Connecting to MongoDB: ${mongoURI}`);

    // Connect to MongoDB
    await mongoose.connect(mongoURI);
    console.log("✓ Connected to MongoDB");

    // Get all courses without slugs or with null slugs
    const courses = await Course.find({
      $or: [{ slug: { $exists: false } }, { slug: null }, { slug: "" }],
    });

    console.log(`\n📊 Found ${courses.length} courses without slugs`);

    if (courses.length === 0) {
      console.log("✅ All courses already have slugs!");
      await mongoose.disconnect();
      return;
    }

    let updatedCount = 0;
    let errorCount = 0;
    let skippedCount = 0;

    console.log("\n🔄 Processing courses...\n");

    for (const course of courses) {
      try {
        // Generate slug from title
        let slug = course.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        // If slug is empty (e.g., title was only special characters)
        if (!slug) {
          slug = `course-${course._id.toString().slice(-8)}`;
          console.log(
            `  ⚠️ Empty slug generated for "${course.title}", using: ${slug}`
          );
        }

        // Check for duplicates and make slug unique
        let uniqueSlug = slug;
        let counter = 1;
        let exists = true;

        while (exists) {
          const existingCourse = await Course.findOne({
            slug: uniqueSlug,
            _id: { $ne: course._id },
          });

          if (!existingCourse) {
            exists = false;
          } else {
            uniqueSlug = `${slug}-${counter}`;
            counter++;
          }
        }

        // Skip if slug is already correct
        if (course.slug === uniqueSlug) {
          console.log(`  ⏭️ Skipped: "${course.title}" -> slug already exists`);
          skippedCount++;
          continue;
        }

        course.slug = uniqueSlug;
        await course.save();
        updatedCount++;
        console.log(
          `  ✅ Updated: "${course.title.substring(
            0,
            50
          )}..." -> "${uniqueSlug}"`
        );
      } catch (error) {
        errorCount++;
        console.error(
          `  ❌ Failed to update course "${course.title.substring(0, 50)}...":`,
          error.message
        );
      }
    }

    // Summary
    console.log("\n" + "=".repeat(50));
    console.log("📋 MIGRATION SUMMARY");
    console.log("=".repeat(50));
    console.log(`Total courses processed: ${courses.length}`);
    console.log(`✅ Successfully updated: ${updatedCount}`);
    console.log(`⏭️ Skipped: ${skippedCount}`);
    console.log(`❌ Failed: ${errorCount}`);

    // Check for any remaining duplicates
    const duplicates = await Course.aggregate([
      { $group: { _id: "$slug", count: { $sum: 1 }, ids: { $push: "$_id" } } },
      { $match: { count: { $gt: 1 }, _id: { $ne: null } } },
    ]);

    if (duplicates.length > 0) {
      console.log("\n⚠️ WARNING: Duplicate slugs found:");
      duplicates.forEach((dup) => {
        console.log(`  - "${dup._id}" appears ${dup.count} times`);
        console.log(
          `    Course IDs: ${dup.ids.map((id) => id.toString()).join(", ")}`
        );
      });
    } else {
      console.log("\n✅ No duplicate slugs found!");
    }

    // Show sample of updated courses
    const sampleCourses = await Course.find().limit(5);
    console.log("\n📚 Sample of courses with slugs:");
    sampleCourses.forEach((course) => {
      console.log(`  - ${course.title.substring(0, 40)}... -> ${course.slug}`);
    });

    await mongoose.disconnect();
    console.log("\n✓ Disconnected from MongoDB");
    console.log("✨ Migration completed successfully!");
  } catch (error) {
    console.error("\n❌ Migration failed:", error);
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    process.exit(1);
  }
}

// Run the migration
addSlugToCourses();
