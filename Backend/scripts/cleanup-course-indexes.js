// backend/scripts/cleanup-course-indexes.js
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

async function cleanupCourseIndexes() {
  try {
    // Get MongoDB URI from environment or use default
    const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/lms";
    console.log(`Connecting to MongoDB: ${mongoURI}`);

    // Connect to MongoDB
    await mongoose.connect(mongoURI);
    console.log("✓ Connected to MongoDB\n");

    // Get all indexes on the courses collection
    const indexes = await Course.collection.indexes();
    console.log("📊 CURRENT INDEXES:");
    console.log("=".repeat(50));
    indexes.forEach((index) => {
      console.log(`  • ${index.name}: ${JSON.stringify(index.key)}`);
      if (index.unique) console.log(`    → Unique: true`);
      if (index.sparse) console.log(`    → Sparse: true`);
    });

    // Check if slug index exists
    const slugIndex = indexes.find((idx) => idx.name === "slug_1");

    if (slugIndex) {
      console.log("\n⚠️ Found existing slug index. Dropping it...");
      try {
        await Course.collection.dropIndex("slug_1");
        console.log("  ✅ Dropped slug_1 index");
      } catch (error) {
        console.log("  ⚠️ Could not drop index:", error.message);
      }
    } else {
      console.log("\n✅ No existing slug index found");
    }

    // Find and fix any courses with duplicate slugs
    console.log("\n" + "=".repeat(50));
    console.log("CHECKING FOR DUPLICATE SLUGS");
    console.log("=".repeat(50));

    const duplicates = await Course.aggregate([
      { $match: { slug: { $exists: true, $ne: null, $ne: "" } } },
      {
        $group: {
          _id: "$slug",
          count: { $sum: 1 },
          ids: { $push: "$_id" },
          titles: { $push: "$title" },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ]);

    if (duplicates.length > 0) {
      console.log(`\n⚠️ Found ${duplicates.length} duplicate slug groups\n`);

      let totalFixed = 0;

      for (const duplicate of duplicates) {
        console.log(
          `📌 Duplicate slug: "${duplicate._id}" (appears ${duplicate.count} times)`
        );
        console.log(`   Course titles:`);
        duplicate.titles.forEach((title, idx) => {
          console.log(`     ${idx + 1}. ${title.substring(0, 60)}...`);
        });

        // Keep the first one, update the rest
        const [firstId, ...restIds] = duplicate.ids;

        for (let i = 0; i < restIds.length; i++) {
          const courseId = restIds[i];
          const course = await Course.findById(courseId);

          if (course) {
            let newSlug = `${course.slug}-${i + 1}`;
            let counter = i + 2;

            // Ensure the new slug is unique
            let slugExists = true;
            while (slugExists) {
              const existing = await Course.findOne({
                slug: newSlug,
                _id: { $ne: courseId },
              });
              if (!existing) {
                slugExists = false;
              } else {
                newSlug = `${course.slug}-${counter}`;
                counter++;
              }
            }

            const oldSlug = course.slug;
            course.slug = newSlug;
            await course.save();
            totalFixed++;
            console.log(`     ✓ Updated: "${oldSlug}" → "${newSlug}"`);
          }
        }
        console.log("");
      }

      console.log(`✅ Fixed ${totalFixed} duplicate slug(s)`);
    } else {
      console.log("✅ No duplicate slugs found");
    }

    // Find courses without slugs
    console.log("\n" + "=".repeat(50));
    console.log("CHECKING FOR COURSES WITHOUT SLUGS");
    console.log("=".repeat(50));

    const coursesWithoutSlugs = await Course.find({
      $or: [{ slug: { $exists: false } }, { slug: null }, { slug: "" }],
    });

    if (coursesWithoutSlugs.length > 0) {
      console.log(
        `\n⚠️ Found ${coursesWithoutSlugs.length} courses without slugs`
      );
      console.log("\n📝 Sample of courses without slugs:");
      coursesWithoutSlugs.slice(0, 5).forEach((course) => {
        console.log(`  • ${course.title.substring(0, 60)}...`);
      });
      console.log(
        "\n💡 Run the migration script to add slugs to these courses:"
      );
      console.log("   node scripts/add-slug-to-courses.js");
    } else {
      console.log("\n✅ All courses have slugs");
    }

    // Recreate the slug index with unique constraint
    console.log("\n" + "=".repeat(50));
    console.log("RECREATING SLUG INDEX");
    console.log("=".repeat(50));

    try {
      await Course.collection.createIndex(
        { slug: 1 },
        { unique: true, sparse: true, name: "slug_1" }
      );
      console.log("✅ Recreated slug_1 index with unique constraint");
    } catch (error) {
      console.error("❌ Failed to recreate index:", error.message);

      // Check if there are still duplicates
      const remainingDuplicates = await Course.aggregate([
        { $group: { _id: "$slug", count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } },
      ]);

      if (remainingDuplicates.length > 0) {
        console.log(
          "\n⚠️ Cannot create unique index - duplicates still exist:"
        );
        remainingDuplicates.forEach((dup) => {
          console.log(`  - "${dup._id}" appears ${dup.count} times`);
        });
        console.log("\n💡 Please fix duplicates before recreating index");
      }
    }

    // Verify the new index
    const newIndexes = await Course.collection.indexes();
    console.log("\n📊 UPDATED INDEXES:");
    console.log("=".repeat(50));
    newIndexes.forEach((index) => {
      console.log(`  • ${index.name}: ${JSON.stringify(index.key)}`);
      if (index.unique) console.log(`    → Unique: true`);
      if (index.sparse) console.log(`    → Sparse: true`);
    });

    // Final statistics
    const totalCourses = await Course.countDocuments();
    const coursesWithSlugs = await Course.countDocuments({
      slug: { $exists: true, $ne: null, $ne: "" },
    });

    console.log("\n" + "=".repeat(50));
    console.log("📊 FINAL STATISTICS");
    console.log("=".repeat(50));
    console.log(`Total courses: ${totalCourses}`);
    console.log(`Courses with slugs: ${coursesWithSlugs}`);
    console.log(`Courses without slugs: ${totalCourses - coursesWithSlugs}`);

    if (coursesWithSlugs === totalCourses) {
      console.log("\n✨ PERFECT! All courses have unique slugs!");
    } else {
      console.log("\n⚠️ Some courses still need slugs. Run migration script.");
    }

    await mongoose.disconnect();
    console.log("\n✓ Disconnected from MongoDB");
    console.log("✨ Cleanup completed successfully!");
  } catch (error) {
    console.error("\n❌ Cleanup failed:", error);
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    process.exit(1);
  }
}

// Run the cleanup
cleanupCourseIndexes();
