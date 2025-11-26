const mongoose = require("mongoose");
require("dotenv").config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

// Function to fix mobile number issues
const fixMobileDuplicates = async () => {
  try {
    console.log("🔧 Fixing mobile number duplicate issues...\n");

    // Step 1: Remove empty secondary mobile numbers that might cause unique constraint issues
    console.log("Step 1: Cleaning up empty secondary mobile numbers...");
    const result1 = await mongoose.connection.db
      .collection("recruiters")
      .updateMany(
        { recsecondarymobileno: { $in: ["", null] } },
        { $unset: { recsecondarymobileno: "" } }
      );
    console.log(
      `✅ Cleaned up ${result1.modifiedCount} empty secondary mobile numbers\n`
    );

    // Step 2: Drop the unique index on recsecondarymobileno if it exists
    console.log("Step 2: Dropping unique index on secondary mobile number...");
    try {
      await mongoose.connection.db
        .collection("recruiters")
        .dropIndex("recsecondarymobileno_1");
      console.log("✅ Dropped unique index on recsecondarymobileno");
    } catch (error) {
      console.log("ℹ️  Index might not exist or already dropped");
    }

    // Step 3: Create a sparse unique index (allows multiple null values)
    console.log(
      "\nStep 3: Creating sparse unique index on secondary mobile number..."
    );
    try {
      await mongoose.connection.db
        .collection("recruiters")
        .createIndex(
          { recsecondarymobileno: 1 },
          { unique: true, sparse: true }
        );
      console.log("✅ Created sparse unique index on recsecondarymobileno");
    } catch (error) {
      console.log("⚠️  Could not create sparse index:", error.message);
    }

    // Step 4: Find and report any remaining duplicates
    console.log("\nStep 4: Checking for remaining duplicates...");
    const duplicates = await mongoose.connection.db
      .collection("recruiters")
      .aggregate([
        {
          $group: {
            _id: "$recmobileno",
            count: { $sum: 1 },
            docs: {
              $push: {
                _id: "$_id",
                recname: "$recname",
                recemail: "$recemail",
              },
            },
          },
        },
        {
          $match: { count: { $gt: 1 } },
        },
      ])
      .toArray();

    if (duplicates.length > 0) {
      console.log("❌ Found duplicate primary mobile numbers:");
      duplicates.forEach((dup) => {
        console.log(`   Mobile: ${dup._id} (${dup.count} occurrences)`);
        dup.docs.forEach((doc) => {
          console.log(`     - ${doc.recname} (${doc.recemail})`);
        });
      });
    } else {
      console.log("✅ No duplicate primary mobile numbers found");
    }

    console.log("\n🎉 Mobile number cleanup completed!");
  } catch (error) {
    console.error("❌ Error fixing mobile duplicates:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed.");
  }
};

// Run the script
const main = async () => {
  await connectDB();
  await fixMobileDuplicates();
};

main();
