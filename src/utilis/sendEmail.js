const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, text, html) => {
  try {
    console.log("🔍 DEBUG: Email configuration being used:");
    console.log("📧 EMAIL_USER:", process.env.EMAIL_USER);
    console.log("🏠 SMTP_HOST:", process.env.SMTP_HOST);
    console.log("🔌 SMTP_PORT:", process.env.SMTP_PORT);
    console.log("🔒 SMTP_SECURE:", process.env.SMTP_SECURE);

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"InternSharks" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html: html || text,
    };

    console.log("📬 Sending email from:", mailOptions.from);
    console.log("📮 Sending email to:", to);

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully to ${to}`);
  } catch (error) {
    console.error("❌ Error sending email:", error);
    throw new Error("Email could not be sent");
  }
};

module.exports = sendEmail;
