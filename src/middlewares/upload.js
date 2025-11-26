const multer = require("multer");
const path = require("path");

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Save files in /uploads folder
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // Use unique filename: timestamp + original name
    cb(null, Date.now() + "-" + file.originalname);
  },
});

// File filter to allow images and documents
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx|txt/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  // Check mimetype for common document types
  const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "application/pdf",
    "application/msword", // .doc
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
    "text/plain", // .txt
  ];

  const mimetypeAllowed = allowedMimeTypes.includes(file.mimetype);

  if (extname && mimetypeAllowed) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `File type not allowed. Only images (jpeg, jpg, png), PDFs, and documents (doc, docx, txt) are allowed. Received: ${file.mimetype}`
      )
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
});

module.exports = upload;
