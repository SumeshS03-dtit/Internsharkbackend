const sendEmail = require("./sendEmail");

// Email template for recruiter when student applies
const sendApplicationNotificationToRecruiter = async (
  recruiterEmail,
  studentName,
  jobTitle,
  companyName
) => {
  const subject = `New Application Received - ${jobTitle}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #2c3e50; margin: 0;">InternSharks</h1>
        <p style="color: #7f8c8d; margin: 5px 0;">Connecting Talent with Opportunity</p>
      </div>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 6px; margin-bottom: 20px;">
        <h2 style="color: #2c3e50; margin-top: 0;">New Application Received!</h2>
        <p style="color: #34495e; line-height: 1.6;">
          A student has applied for a position at your company. Here are the details:
        </p>
      </div>
      
      <div style="background-color: #fff; padding: 20px; border: 1px solid #e9ecef; border-radius: 6px; margin-bottom: 20px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: bold; color: #2c3e50;">Student Name:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #34495e;">${studentName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: bold; color: #2c3e50;">Position:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #34495e;">${jobTitle}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; font-weight: bold; color: #2c3e50;">Company:</td>
            <td style="padding: 10px 0; color: #34495e;">${companyName}</td>
          </tr>
        </table>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <p style="color: #34495e; margin-bottom: 20px;">
          Please log in to your recruiter dashboard to review the application and take action.
        </p>
        <a href="${"https://internsharks.ai/"}" 
           style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
          View Application
        </a>
      </div>
      
      <div style="border-top: 1px solid #e9ecef; padding-top: 20px; text-align: center; color: #7f8c8d; font-size: 14px;">
        <p>This is an automated notification from InternSharks.</p>
        <p>© ${new Date().getFullYear()} InternSharks. All rights reserved.</p>
      </div>
    </div>
  `;

  const textContent = `
    New Application Received!
    
    A student has applied for a position at your company:
    
    Student Name: ${studentName}
    Position: ${jobTitle}
    Company: ${companyName}
    
    Please log in to your recruiter dashboard to review the application.
    
    Best regards,
    InternSharks Team
  `;

  try {
    await sendEmail(recruiterEmail, subject, textContent, htmlContent);
    console.log(
      `✅ Application notification sent to recruiter: ${recruiterEmail}`
    );
  } catch (error) {
    console.error(
      `❌ Failed to send application notification to recruiter: ${recruiterEmail}`,
      error
    );
    throw error;
  }
};

// Email template for student when application status is updated
const sendApplicationStatusUpdateToStudent = async (
  studentEmail,
  studentName,
  jobTitle,
  companyName,
  status
) => {
  let subject, statusMessage, statusColor, actionText;

  switch (status.toLowerCase()) {
    case "approved":
    case "selected":
      subject = `🎉 Congratulations! Your application has been approved - ${jobTitle}`;
      statusMessage = "Congratulations! Your application has been approved.";
      statusColor = "#27ae60";
      actionText = "The recruiter will contact you soon with next steps.";
      break;
    case "shortlisted":
      subject = `📋 You've been shortlisted - ${jobTitle}`;
      statusMessage = "Great news! You have been shortlisted for the position.";
      statusColor = "#f39c12";
      actionText = "The recruiter may contact you for further evaluation.";
      break;
    case "rejected":
      subject = `Application Update - ${jobTitle}`;
      statusMessage =
        "Thank you for your interest. Unfortunately, your application was not selected this time.";
      statusColor = "#e74c3c";
      actionText = "Don't give up! Keep applying to other opportunities.";
      break;
    case "under review":
      subject = `Application Under Review - ${jobTitle}`;
      statusMessage = "Your application is currently under review.";
      statusColor = "#3498db";
      actionText = "We will update you once the review is complete.";
      break;
    default:
      subject = `Application Status Update - ${jobTitle}`;
      statusMessage = `Your application status has been updated to: ${status}`;
      statusColor = "#34495e";
      actionText = "Please check your dashboard for more details.";
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #2c3e50; margin: 0;">InternSharks</h1>
        <p style="color: #7f8c8d; margin: 5px 0;">Connecting Talent with Opportunity</p>
      </div>
      
      <div style="background-color: ${statusColor}; color: white; padding: 20px; border-radius: 6px; margin-bottom: 20px; text-align: center;">
        <h2 style="margin: 0 0 10px 0;">Application Status Update</h2>
        <p style="margin: 0; font-size: 16px;">${statusMessage}</p>
      </div>
      
      <div style="background-color: #fff; padding: 20px; border: 1px solid #e9ecef; border-radius: 6px; margin-bottom: 20px;">
        <p style="color: #34495e; margin-bottom: 15px;">Hello ${studentName},</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: bold; color: #2c3e50;">Position:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #34495e;">${jobTitle}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: bold; color: #2c3e50;">Company:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #34495e;">${companyName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; font-weight: bold; color: #2c3e50;">Status:</td>
            <td style="padding: 10px 0; color: ${statusColor}; font-weight: bold;">${status}</td>
          </tr>
        </table>
        
        <p style="color: #34495e; line-height: 1.6;">${actionText}</p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${"https://internsharks.ai/"}" 
           style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
          View My Applications
        </a>
      </div>
      
      <div style="border-top: 1px solid #e9ecef; padding-top: 20px; text-align: center; color: #7f8c8d; font-size: 14px;">
        <p>This is an automated notification from InternSharks.</p>
        <p>© ${new Date().getFullYear()} InternSharks. All rights reserved.</p>
      </div>
    </div>
  `;

  const textContent = `
    Application Status Update
    
    Hello ${studentName},
    
    ${statusMessage}
    
    Position: ${jobTitle}
    Company: ${companyName}
    Status: ${status}
    
    ${actionText}
    
    Best regards,
    InternSharks Team
  `;

  try {
    await sendEmail(studentEmail, subject, textContent, htmlContent);
    console.log(
      `✅ Status update notification sent to student: ${studentEmail}`
    );
  } catch (error) {
    console.error(
      `❌ Failed to send status update notification to student: ${studentEmail}`,
      error
    );
    throw error;
  }
};

module.exports = {
  sendApplicationNotificationToRecruiter,
  sendApplicationStatusUpdateToStudent,
};
