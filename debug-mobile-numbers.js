const mongoose = require("mongoose");
require("dotenv").config();

// Import models
const Recruiter = require("./src/models/recruiterRegister");
const Student = require("./src/models/studentregister");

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

// Function to debug mobile numbers
const debugMobileNumbers = async () => {
  try {
    console.log("🔍 Debugging mobile number conflicts...\n");

    // Check all recruiters
    console.log("📋 All Recruiters:");
    const recruiters = await Recruiter.find(
      {},
      "recname recemail recmobileno recsecondarymobileno"
    );
    recruiters.forEach((recruiter, index) => {
      console.log(`${index + 1}. ${recruiter.recname}`);
      console.log(`   Email: ${recruiter.recemail}`);
      console.log(`   Primary Mobile: ${recruiter.recmobileno}`);
      console.log(
        `   Secondary Mobile: ${recruiter.recsecondarymobileno || "Not provided"}`
      );
      console.log("");
    });

    // Check for duplicate mobile numbers in recruiters
    console.log("🔍 Checking for duplicate mobile numbers in recruiters...");
    const allRecruiterMobiles = [];
    const duplicateRecruiterMobiles = [];

    recruiters.forEach((recruiter) => {
      if (recruiter.recmobileno) {
        if (allRecruiterMobiles.includes(recruiter.recmobileno)) {
          duplicateRecruiterMobiles.push(recruiter.recmobileno);
        } else {
          allRecruiterMobiles.push(recruiter.recmobileno);
        }
      }

      if (recruiter.recsecondarymobileno) {
        if (allRecruiterMobiles.includes(recruiter.recsecondarymobileno)) {
          duplicateRecruiterMobiles.push(recruiter.recsecondarymobileno);
        } else {
          allRecruiterMobiles.push(recruiter.recsecondarymobileno);
        }
      }
    });

    if (duplicateRecruiterMobiles.length > 0) {
      console.log("❌ Found duplicate mobile numbers in recruiters:");
      duplicateRecruiterMobiles.forEach((mobile) =>
        console.log(`   - ${mobile}`)
      );
    } else {
      console.log("✅ No duplicate mobile numbers found in recruiters");
    }

    // Check students
    console.log("\n📋 All Students with mobile numbers:");
    const students = await Student.find({}, "studname studemail studmobileno");
    students.forEach((student, index) => {
      console.log(`${index + 1}. ${student.studname}`);
      console.log(`   Email: ${student.studemail}`);
      console.log(`   Mobile: ${student.studmobileno}`);
      console.log("");
    });

    // Check for conflicts between recruiters and students
    console.log(
      "🔍 Checking for mobile number conflicts between recruiters and students..."
    );
    const studentMobiles = students.map((s) => s.studmobileno).filter(Boolean);
    const conflicts = [];

    allRecruiterMobiles.forEach((mobile) => {
      if (studentMobiles.includes(mobile)) {
        conflicts.push(mobile);
      }
    });

    if (conflicts.length > 0) {
      console.log(
        "❌ Found mobile number conflicts between recruiters and students:"
      );
      conflicts.forEach((mobile) => console.log(`   - ${mobile}`));
    } else {
      console.log(
        "✅ No mobile number conflicts found between recruiters and students"
      );
    }

    // Check for empty secondary mobile numbers
    console.log("\n🔍 Checking for empty secondary mobile numbers...");
    const emptySecondaryMobiles = recruiters.filter(
      (r) => !r.recsecondarymobileno || r.recsecondarymobileno === ""
    );
    console.log(
      `Found ${emptySecondaryMobiles.length} recruiters with empty secondary mobile numbers`
    );

    // Summary
    console.log("\n📊 Summary:");
    console.log(`   Total Recruiters: ${recruiters.length}`);
    console.log(`   Total Students: ${students.length}`);
    console.log(
      `   Duplicate Recruiter Mobiles: ${duplicateRecruiterMobiles.length}`
    );
    console.log(`   Recruiter-Student Conflicts: ${conflicts.length}`);
    console.log(`   Empty Secondary Mobiles: ${emptySecondaryMobiles.length}`);
  } catch (error) {
    console.error("❌ Error debugging mobile numbers:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed.");
  }
};

// Run the script
const main = async () => {
  await connectDB();
  await debugMobileNumbers();
};

main();
