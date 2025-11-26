const {
  sendApplicationNotificationToRecruiter,
  sendApplicationStatusUpdateToStudent,
} = require("./src/utilis/applicationEmailService");

// Test email notifications
async function testApplicationEmails() {
  console.log("🧪 Testing Application Email Notifications...\n");

  try {
    // Test 1: Recruiter notification when student applies
    console.log("📧 Test 1: Sending application notification to recruiter...");
    await sendApplicationNotificationToRecruiter(
      "recruiter@example.com",
      "John Doe",
      "Tester intern",
      "Tabsquare"
    );
    console.log("✅ Recruiter notification sent successfully!\n");

    // Test 2: Student notification when application is approved
    console.log("📧 Test 2: Sending approval notification to student...");
    await sendApplicationStatusUpdateToStudent(
      "student@example.com",
      "John Doe",
      "Tester intern",
      "Tabsquare",
      "Selected"
    );
    console.log("✅ Student approval notification sent successfully!\n");

    // Test 3: Student notification when application is rejected
    console.log("📧 Test 3: Sending rejection notification to student...");
    await sendApplicationStatusUpdateToStudent(
      "student@example.com",
      "John Doe",
      "Tester intern",
      "Tabsquare",
      "Rejected"
    );
    console.log("✅ Student rejection notification sent successfully!\n");

    // Test 4: Student notification when application is shortlisted
    console.log("📧 Test 4: Sending shortlist notification to student...");
    await sendApplicationStatusUpdateToStudent(
      "student@example.com",
      "John Doe",
      "Tester intern",
      "Tabsquare",
      "Shortlisted"
    );
    console.log("✅ Student shortlist notification sent successfully!\n");

    console.log("🎉 All email tests completed successfully!");
  } catch (error) {
    console.error("❌ Email test failed:", error);
  }
}

// Run the test
testApplicationEmails();
