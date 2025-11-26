require("dotenv").config();
const connectDB = require("./src/config/db");
const app = require("./src/app");

// Connect to MongoDB
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📧 Email configured: ${process.env.EMAIL_USER}`);
  console.log(
    `📬 SMTP Host: ${process.env.SMTP_HOST || "smtp.gmail.com (default)"}`
  );
});
