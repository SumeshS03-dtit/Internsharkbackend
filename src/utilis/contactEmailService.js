const sendEmail = require("./sendEmail");

// Email template for contact form submissions
const sendContactFormEmail = async (name, email, subject, message) => {
  const recipientEmail = "info@internsharks.com";
  const emailSubject = `Contact Form Submission: ${subject}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #2c3e50; margin: 0;">InternSharks</h1>
        <p style="color: #7f8c8d; margin: 5px 0;">Contact Form Submission</p>
      </div>
      
      <div style="background-color: #3498db; color: white; padding: 20px; border-radius: 6px; margin-bottom: 20px; text-align: center;">
        <h2 style="margin: 0 0 10px 0;">New Contact Form Submission</h2>
        <p style="margin: 0; font-size: 16px;">Someone has submitted a message through the contact form</p>
      </div>
      
      <div style="background-color: #fff; padding: 20px; border: 1px solid #e9ecef; border-radius: 6px; margin-bottom: 20px;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: bold; color: #2c3e50; width: 30%;">Name:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #34495e;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: bold; color: #2c3e50;">Email:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #34495e;">${email}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: bold; color: #2c3e50;">Subject:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #34495e;">${subject}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; font-weight: bold; color: #2c3e50; vertical-align: top;">Message:</td>
            <td style="padding: 10px 0; color: #34495e; line-height: 1.6;">${message.replace(/\n/g, "<br>")}</td>
          </tr>
        </table>
      </div>
      
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
        <p style="margin: 0; color: #6c757d; font-size: 14px;">
          <strong>Reply Instructions:</strong> You can reply directly to this email to respond to ${name} at ${email}
        </p>
      </div>
      
      <div style="border-top: 1px solid #e9ecef; padding-top: 20px; text-align: center; color: #7f8c8d; font-size: 14px;">
        <p>This message was sent through the InternSharks contact form.</p>
        <p>Submitted on: ${new Date().toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}</p>
        <p>© ${new Date().getFullYear()} InternSharks. All rights reserved.</p>
      </div>
    </div>
  `;

  const textContent = `
    New Contact Form Submission
    
    Name: ${name}
    Email: ${email}
    Subject: ${subject}
    
    Message:
    ${message}
    
    ---
    This message was sent through the InternSharks contact form.
    Submitted on: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
    
    You can reply directly to this email to respond to the sender.
  `;

  try {
    await sendEmail(recipientEmail, emailSubject, textContent, htmlContent);
    console.log(`✅ Contact form email sent to: ${recipientEmail}`);
  } catch (error) {
    console.error(
      `❌ Failed to send contact form email to: ${recipientEmail}`,
      error
    );
    throw error;
  }
};

// Email template for auto-reply to the person who submitted the form
const sendContactFormAutoReply = async (name, email, subject) => {
  const autoReplySubject = `Thank you for contacting InternSharks - We received your message`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #2c3e50; margin: 0;">InternSharks</h1>
        <p style="color: #7f8c8d; margin: 5px 0;">Connecting Talent with Opportunity</p>
      </div>
      
      <div style="background-color: #27ae60; color: white; padding: 20px; border-radius: 6px; margin-bottom: 20px; text-align: center;">
        <h2 style="margin: 0 0 10px 0;">Thank You for Contacting Us!</h2>
        <p style="margin: 0; font-size: 16px;">We have received your message and will get back to you soon.</p>
      </div>
      
      <div style="background-color: #fff; padding: 20px; border: 1px solid #e9ecef; border-radius: 6px; margin-bottom: 20px;">
        <p style="color: #34495e; margin-bottom: 15px;">Hello ${name},</p>
        
        <p style="color: #34495e; line-height: 1.6; margin-bottom: 15px;">
          Thank you for reaching out to InternSharks! We have successfully received your message regarding "<strong>${subject}</strong>".
        </p>
        
        <p style="color: #34495e; line-height: 1.6; margin-bottom: 15px;">
          Our team will review your inquiry and respond within 24-48 hours. We appreciate your interest in InternSharks and look forward to assisting you.
        </p>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <p style="margin: 0; color: #6c757d; font-size: 14px;">
            <strong>What happens next?</strong><br>
            • Our team will review your message<br>
            • We'll respond within 24-48 hours<br>
            • You'll receive a personalized response to your inquiry
          </p>
        </div>
        
        <p style="color: #34495e; line-height: 1.6;">
          In the meantime, feel free to explore our platform and discover exciting internship opportunities!
        </p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}" 
           style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
          Visit InternSharks
        </a>
      </div>
      
      <div style="border-top: 1px solid #e9ecef; padding-top: 20px; text-align: center; color: #7f8c8d; font-size: 14px;">
        <p>This is an automated response. Please do not reply to this email.</p>
        <p>If you need immediate assistance, please contact us at info@internsharks.com</p>
        <p>© ${new Date().getFullYear()} InternSharks. All rights reserved.</p>
      </div>
    </div>
  `;

  const textContent = `
    Thank You for Contacting InternSharks!
    
    Hello ${name},
    
    Thank you for reaching out to InternSharks! We have successfully received your message regarding "${subject}".
    
    Our team will review your inquiry and respond within 24-48 hours. We appreciate your interest in InternSharks and look forward to assisting you.
    
    What happens next?
    • Our team will review your message
    • We'll respond within 24-48 hours
    • You'll receive a personalized response to your inquiry
    
    In the meantime, feel free to explore our platform and discover exciting internship opportunities!
    
    Best regards,
    InternSharks Team
    
    ---
    This is an automated response. Please do not reply to this email.
    If you need immediate assistance, please contact us at info@internsharks.com
  `;

  try {
    await sendEmail(email, autoReplySubject, textContent, htmlContent);
    console.log(`✅ Auto-reply sent to: ${email}`);
  } catch (error) {
    console.error(`❌ Failed to send auto-reply to: ${email}`, error);
    // Don't throw error for auto-reply failure
  }
};

module.exports = {
  sendContactFormEmail,
  sendContactFormAutoReply,
};
