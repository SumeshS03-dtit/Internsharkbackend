const {
  sendContactFormEmail,
  sendContactFormAutoReply,
} = require("./src/utilis/contactEmailService");

// Test contact form email functionality
async function testContactEmails() {
  console.log("🧪 Testing Contact Form Email Notifications...\n");

  try {
    // Test 1: Contact form submission to info@internsharks.com
    console.log(
      "📧 Test 1: Sending contact form submission to info@internsharks.com..."
    );
    await sendContactFormEmail(
      "John Doe",
      "john.doe@example.com",
      "Inquiry about Internship Opportunities",
      "Hello, I am interested in learning more about the internship opportunities available on your platform. Could you please provide more information about the application process and requirements? Thank you!"
    );
    console.log("✅ Contact form email sent successfully!\n");

    // Test 2: Auto-reply to the person who submitted the form
    console.log("📧 Test 2: Sending auto-reply to form submitter...");
    await sendContactFormAutoReply(
      "John Doe",
      "john.doe@example.com",
      "Inquiry about Internship Opportunities"
    );
    console.log("✅ Auto-reply email sent successfully!\n");

    console.log("🎉 All contact form email tests completed successfully!");
  } catch (error) {
    console.error("❌ Contact form email test failed:", error);
  }
}

// Run the test
testContactEmails();
