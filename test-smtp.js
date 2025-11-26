require("dotenv").config();
const nodemailer = require("nodemailer");

const testSMTPConnection = async () => {
  console.log("🔍 Testing SMTP Connection...");
  console.log("📧 EMAIL_USER:", process.env.EMAIL_USER);
  console.log("🏠 SMTP_HOST:", process.env.SMTP_HOST);
  console.log("🔌 SMTP_PORT:", process.env.SMTP_PORT);
  console.log("🔒 SMTP_SECURE:", process.env.SMTP_SECURE);

  try {
    // Create transporter with your current settings
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    console.log("\n⏳ Verifying SMTP connection...");

    // Test the connection
    await transporter.verify();
    console.log("✅ SMTP Connection successful!");

    // Send a test email
    console.log("\n📤 Sending test email...");
    const testEmail = {
      from: `"InternSharks Test" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // Send to yourself
      subject: "SMTP Test - InternSharks",
      text: "This is a test email to verify SMTP configuration.",
      html: `
        <h2>SMTP Test Successful!</h2>
        <p>This email was sent from: <strong>${process.env.EMAIL_USER}</strong></p>
        <p>SMTP Host: <strong>${process.env.SMTP_HOST}</strong></p>
        <p>SMTP Port: <strong>${process.env.SMTP_PORT}</strong></p>
        <p>Time: <strong>${new Date().toLocaleString()}</strong></p>
      `,
    };

    const result = await transporter.sendMail(testEmail);
    console.log("✅ Test email sent successfully!");
    console.log("📧 Message ID:", result.messageId);
    console.log("📬 Email sent from:", testEmail.from);
  } catch (error) {
    console.error("❌ SMTP Connection failed:");
    console.error("Error:", error.message);

    if (error.code === "EAUTH") {
      console.log("\n💡 Authentication failed. Possible issues:");
      console.log("   - Wrong email or password");
      console.log("   - Need to enable 'Less secure apps' or use App Password");
      console.log("   - SMTP host might be incorrect");
    } else if (error.code === "ECONNECTION") {
      console.log("\n💡 Connection failed. Possible issues:");
      console.log("   - Wrong SMTP host or port");
      console.log("   - Firewall blocking the connection");
      console.log("   - SMTP server is down");
    } else if (error.code === "ETIMEDOUT") {
      console.log("\n💡 Connection timeout. Possible issues:");
      console.log("   - Wrong SMTP host or port");
      console.log("   - Network connectivity issues");
    }

    console.log("\n🔧 Try these common SMTP settings:");
    console.log("Gmail: smtp.gmail.com:587 (TLS) or smtp.gmail.com:465 (SSL)");
    console.log("Outlook: smtp.office365.com:587");
    console.log("Yahoo: smtp.mail.yahoo.com:587");
    console.log(
      "Custom domain: Usually mail.yourdomain.com:587 or smtp.yourdomain.com:587"
    );
  }
};

// Run the test
testSMTPConnection();
