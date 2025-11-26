const {
  sendContactFormEmail,
  sendContactFormAutoReply,
} = require("../utilis/contactEmailService");

// Handle contact form submission
const submitContactForm = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required (name, email, subject, message)",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    // Validate message length
    if (message.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Message must be at least 10 characters long",
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message must be less than 1000 characters",
      });
    }

    console.log(
      `📧 Processing contact form submission from: ${name} (${email})`
    );

    // Send email to info@internsharks.com
    try {
      await sendContactFormEmail(name, email, subject, message);
    } catch (emailError) {
      console.error("Failed to send contact form email:", emailError);
      return res.status(500).json({
        success: false,
        message: "Failed to send your message. Please try again later.",
      });
    }

    // Send auto-reply to the user (don't fail if this doesn't work)
    try {
      await sendContactFormAutoReply(name, email, subject);
    } catch (autoReplyError) {
      console.error("Failed to send auto-reply:", autoReplyError);
      // Continue execution - auto-reply failure shouldn't affect the main response
    }

    res.status(200).json({
      success: true,
      message:
        "Thank you for your message! We have received your inquiry and will get back to you within 24-48 hours.",
    });
  } catch (error) {
    console.error("Contact form submission error:", error);
    res.status(500).json({
      success: false,
      message: "An unexpected error occurred. Please try again later.",
    });
  }
};

module.exports = {
  submitContactForm,
};
