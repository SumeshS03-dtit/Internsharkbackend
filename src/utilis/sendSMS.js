const axios = require("axios");

/**
 * Send OTP SMS using MSG91
 * @param {string} mobile - Mobile number (10 digits)
 * @param {string} otp - OTP code
 * @param {string} userName - User's name (optional)
 * @returns {Promise<Object>} - Response from MSG91
 */
const sendOTPSMS = async (mobile, otp, userName = "User") => {
  try {
    // MSG91 credentials from environment variables
    const authKey = process.env.MSG91_AUTH_KEY;
    const senderId = process.env.MSG91_SENDER_ID || "TSITRD";
    const templateId =
      process.env.MSG91_TEMPLATE_ID || "6754191ed6fc05478b362db2";

    // Check if auth key is configured and not the placeholder
    if (!authKey || authKey === "your_msg91_auth_key_here") {
      return {
        success: false,
        message:
          "MSG91 SMS service is not configured. Please add MSG91_AUTH_KEY to environment variables.",
        error: "MSG91_AUTH_KEY not configured",
      };
    }

    // Ensure mobile number is 10 digits
    const cleanMobile = mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      throw new Error("Invalid mobile number format. Must be 10 digits.");
    }

    // MSG91 OTP API endpoint (as per documentation)
    const url = `https://control.msg91.com/api/v5/otp`;

    // Request options for MSG91 OTP API
    // Template: Dear user, {#var#} is your OTP for logging in to Wellbits...
    const options = {
      method: "POST",
      url: url,
      params: {
        template_id: templateId,
        mobile: `91${cleanMobile}`, // 91 + 10 digit mobile
        authkey: authKey,
        otp: otp, // IMPORTANT: Send our OTP here so MSG91 uses it instead of generating its own
        otp_expiry: "10", // 10 minutes
        realTimeResponse: "1", // Get real-time response
      },
      headers: {
        "content-type": "application/json",
        "Content-Type": "application/JSON",
      },
      data: {
        // Template variables - your template uses {#var#}
        OTP: otp, // The OTP value for {#var#} placeholder
      },
    };

    console.log("📤 Calling MSG91 OTP API...");
    console.log("📤 Request params:", {
      template_id: templateId,
      mobile: `91${cleanMobile}`,
      authkey: authKey.substring(0, 10) + "...",
      otp: otp, // Our OTP that MSG91 should use
      otp_expiry: "10",
    });
    console.log("📤 Request data:", { OTP: otp });

    // Make API request to MSG91 using axios.request
    const response = await axios.request(options);

    console.log("✅ MSG91 Response:", response.data);
    console.log("📱 SMS sent to:", `91${cleanMobile}`);

    // Check if MSG91 actually accepted the request
    if (response.data && response.data.type === "success") {
      return {
        success: true,
        message: "OTP sent successfully via SMS",
        data: response.data,
      };
    } else {
      // MSG91 returned but with error
      console.error("❌ MSG91 returned error:", response.data);
      return {
        success: false,
        message: response.data?.message || "SMS service returned an error",
        error: response.data,
      };
    }
  } catch (error) {
    console.error(
      "❌ Error sending SMS:",
      error.response?.data || error.message
    );

    // Return error details
    return {
      success: false,
      message:
        error.response?.data?.message || error.message || "Failed to send SMS",
      error: error.response?.data || error.message,
    };
  }
};

/**
 * Send custom SMS using MSG91
 * @param {string} mobile - Mobile number
 * @param {string} message - SMS message
 * @returns {Promise<Object>}
 */
const sendCustomSMS = async (mobile, message) => {
  try {
    const authKey = process.env.MSG91_AUTH_KEY;
    const senderId = process.env.MSG91_SENDER_ID || "TSITRD";

    if (!authKey) {
      throw new Error("MSG91_AUTH_KEY not configured");
    }

    const cleanMobile = mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      throw new Error("Invalid mobile number");
    }

    const url = `https://control.msg91.com/api/v5/flow/`;

    const payload = {
      sender: senderId,
      route: "4",
      country: "91",
      sms: [
        {
          message: message,
          to: [`91${cleanMobile}`],
        },
      ],
    };

    const response = await axios.post(url, payload, {
      headers: {
        authkey: authKey,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      message: "SMS sent successfully",
      data: response.data,
    };
  } catch (error) {
    console.error(
      "Error sending custom SMS:",
      error.response?.data || error.message
    );
    return {
      success: false,
      message: "Failed to send SMS",
      error: error.response?.data || error.message,
    };
  }
};

module.exports = {
  sendOTPSMS,
  sendCustomSMS,
};
