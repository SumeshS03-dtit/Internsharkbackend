const mongoose = require("mongoose");
require("dotenv").config();

// Import the Industry model
const Industry = require("./src/models/Industrymodel");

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

// Industries to add
const industriesToAdd = [
  "Information Technology",
  "Logistics",
  "Finance",
  "Healthcare",
  "Hospitality & Tourism",
];

// Function to update industries
const updateIndustries = async () => {
  try {
    console.log("🔄 Starting industry database update...\n");

    // Step 1: Remove industryimage field from all existing industries
    console.log(
      "Step 1: Removing industryimage field from existing industries..."
    );
    const removeResult = await mongoose.connection.db
      .collection("industries")
      .updateMany(
        {}, // Empty filter to match all documents
        { $unset: { industryimage: "" } } // Remove the industryimage field
      );
    console.log(
      `✅ Removed industryimage field from ${removeResult.modifiedCount} industries\n`
    );

    // Step 2: Add new industries
    console.log("Step 2: Adding new industries...");
    let addedCount = 0;

    for (const industryName of industriesToAdd) {
      // Check if industry already exists
      const existingIndustry = await Industry.findOne({ name: industryName });

      if (existingIndustry) {
        console.log(
          `   ⚠️  Industry "${industryName}" already exists, skipping...`
        );
      } else {
        // Create new industry
        const newIndustry = new Industry({
          name: industryName,
        });

        await newIndustry.save();
        console.log(`   ✅ Added industry: "${industryName}"`);
        addedCount++;
      }
    }

    console.log(`\n📊 Summary: Added ${addedCount} new industries`);

    // Step 3: Display all industries
    console.log("\n📋 Current industries in database:");
    const allIndustries = await Industry.find().sort({ name: 1 });
    allIndustries.forEach((industry, index) => {
      console.log(`   ${index + 1}. ${industry.name}`);
    });

    console.log(`\n🎉 Industry database update completed successfully!`);
    console.log(`   Total industries: ${allIndustries.length}`);
  } catch (error) {
    console.error("❌ Error updating industries:", error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed.");
  }
};

// Run the script
const main = async () => {
  await connectDB();
  await updateIndustries();
};

main();
