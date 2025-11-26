require("dotenv").config();
const { sendOTPSMS } = require("./src/utilis/sendSMS");

/**
 * Test script for MSG91 SMS integration
 * Usage: node test-sms.js
 */

async function testSMS() {
  console.log("🧪 Testing MSG91 SMS Integration...\n");

  // Test mobile number (replace with your test number)
  const testMobile = "9876543210"; // Replace with actual test number
  const testOTP = "123456";
  const testUserName = "Test User";

  console.log("📱 Test Details:");
  console.log(`   Mobile: ${testMobile}`);
  console.log(`   OTP: ${testOTP}`);
  console.log(`   User: ${testUserName}\n`);

  console.log("📤 Sending SMS...\n");

  try {
    const result = await sendOTPSMS(testMobile, testOTP, testUserName);

    if (result.success) {
      console.log("✅ SUCCESS: SMS sent successfully!");
      console.log("📊 Response:", JSON.stringify(result.data, null, 2));
    } else {
      console.log("❌ FAILED: SMS sending failed");
      console.log("📊 Error:", JSON.stringify(result.error, null, 2));
    }
  } catch (error) {
    console.error("❌ EXCEPTION:", error.message);
  }

  console.log("\n✅ Test completed!");
}

// Check if MSG91 credentials are configured
if (
  !process.env.MSG91_AUTH_KEY ||
  process.env.MSG91_AUTH_KEY === "your_msg91_auth_key_here"
) {
  console.error("❌ ERROR: MSG91_AUTH_KEY not configured in .env file");
  console.log("\n📝 Please add your MSG91 credentials to backend/.env:");
  console.log("   MSG91_AUTH_KEY=your_actual_auth_key");
  console.log("   MSG91_SENDER_ID=TSITRD");
  console.log("   MSG91_TEMPLATE_ID=6754191ed6fc05478b362db2\n");
  process.exit(1);
}

// Run the test
testSMS();
