const Student = require("../models/studentregister");
const recruiter = require("../models/recruiterRegister");
const generateToken = require("../utilis/generateToken");
const EmailVerification = require("../models/studentEmailVerification");

//register a new student
const registerStudent = async (req, res) => {
  try {
    console.log("=== Registration Request ===");
    console.log("Body:", req.body);
    console.log("Files:", req.files);
    console.log("Location Values:");
    console.log("- College Location:", req.body.studcollegelocation);
    console.log("- High School Location:", req.body.studhighschoollocation);
    console.log(
      "- Secondary School Location:",
      req.body.studsecondaryschoollocation
    );
    const files = req.files;
    const { studemail, studmobileno } = req.body;

    // 1️⃣ Check if email already exists
    const existingStudent = await Student.findOne({ studemail });
    if (existingStudent) {
      return res
        .status(400)
        .json({ message: "User already registered with this email" });
    }

    // 2️⃣ Check if email is verified (OTP flow should mark it verified in DB or temp collection)
    const emailVerified = await EmailVerification.findOne({
      email: studemail,
      isVerified: true,
    });
    if (!emailVerified) {
      return res
        .status(400)
        .json({ message: "Please verify your email before registering" });
    }

    // Check if mobile exists in Student collection
    const existingStudentMobile = await Student.findOne({ studmobileno });
    if (existingStudentMobile) {
      return res.status(400).json({
        message: "Mobile number already registered with another student",
      });
    }

    // Check if mobile exists in Recruiter collection
    const existingRecruiterMobile = await recruiter.findOne({
      $or: [
        { recmobileno: studmobileno },
        { recsecondarymobileno: studmobileno },
      ],
    });
    if (existingRecruiterMobile) {
      return res
        .status(400)
        .json({ message: "Mobile number already registered with a recruiter" });
    }

    // 3️⃣ Create new student
    const student = new Student({
      studprofile: files?.studprofile?.[0]?.path,
      studname: req.body.studname,
      studgender: req.body.studgender,
      studdob: req.body.studdob,
      studemail,
      studmobileno: req.body.studmobileno,
      studentaddress: req.body.studentaddress,
      studentdegree: req.body.studentdegree,
      studentfieldofstudy: req.body.studentfieldofstudy,
      studentcollegename: req.body.studentcollegename,
      studcollegestartyear: req.body.studcollegestartyear,
      studcollegeendyear: req.body.studcollegeendyear,
      studcollegelocation: req.body.studcollegelocation,
      studhighschollname: req.body.studhighschollname,
      studhighschoolpercentage: req.body.studhighschoolpercentage,
      studhighschoollocation: req.body.studhighschoollocation,
      studentsecondaryschoolname: req.body.studentsecondaryschoolname,
      studentsecondaryschoolpercentage: req.body.studentsecondaryschoolpercentage,
      studprogramminglang: req.body.studprogramminglang,
      studsecondaryschoollocation: req.body.studsecondaryschoollocation,
      studprojectname: req.body.studprojectname,
      studprojectdecription: req.body.studprojectdecription,
      studentcertificate: files?.studentcertificate?.[0]?.path,
      studentresume: files?.studentresume?.[0]?.path,
      studentcoverletter: files?.studentcoverletter?.[0]?.path,
      studentAdhar: files?.studentAdhar ? files.studentAdhar.map(file => file.path) : [],
      studentId: files?.studentId ? files.studentId.map(file => file.path) : [],
    });

    const savedStudent = await student.save();

    // 4️⃣ Generate JWT token
    const studtoken = generateToken(savedStudent._id);

    res.status(201).json({
      message: "Student registered successfully",
      student: {
        id: savedStudent._id,
        studname: savedStudent.studname,
        studentresume: savedStudent.studentresume,
      },
      studtoken,
    });
  } catch (error) {
    console.error("=== Registration Error ===");
    console.error("Error:", error);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);

    if (error.code === 11000 && error.keyPattern?.studemail) {
      return res
        .status(400)
        .json({ message: "User already registered with this email" });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation Error",
        error: error.message,
        details: error.errors,
      });
    }

    res.status(500).json({
      message: "Server Error",
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
};

//get all students detail
const getStudents = async (req, res) => {
  try {
    const { studentdegree, studentcollegename, studcityname } = req.query;

    // 🎯 Step 1: Build filter dynamically
    let filter = {};

    if (studentdegree) filter.studentdegree = studentdegree;
    if (studentcollegename) filter.studentcollegename = studentcollegename;
    if (studcityname) filter.studcityname = studcityname;

    // 🎯 Step 2: Fetch from DB
    const students = await Student.find(filter);
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

//get detail of single student by id
const getStudentById = async (req, res) => {
  try {
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required" });
    }

    // Find student
    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

//update the student detail
const updateStudentById = async (req, res) => {
  try {
    const studentId = req.student.id; // ✅ Get ID from token
    const body = req.body;
    const files = req.files;

    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required" });
    }

    // 1️⃣ Find the student first
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // 2️⃣ Update fields conditionally
    student.studprofile = files?.studprofile?.[0]?.path || student.studprofile;
    student.studname = body.studname || student.studname;
    student.studgender = body.studgender || student.studgender;
    student.studdob = body.studdob || student.studdob;
    // student.studemail = body.studemail || student.studemail;
    student.studmobileno = body.studmobileno || student.studmobileno;
    student.studentaddress = body.studentaddress || student.studentaddress;
    student.studentdegree = body.studentdegree || student.studentdegree;
    student.studentfieldofstudy =
      body.studentfieldofstudy || student.studentfieldofstudy;
    student.studentcollegename =
      body.studentcollegename || student.studentcollegename;
    student.studcollegestartyear =
      body.studcollegestartyear || student.studcollegestartyear;
    student.studcollegeendyear =
      body.studcollegeendyear || student.studcollegeendyear;
    student.studcollegelocation =
      body.studcollegelocation || student.studcollegelocation;
    student.studhighschollname =
      body.studhighschollname || student.studhighschollname;
    student.studhighschoolpercentage =
      body.studhighschoolpercentage || student.studhighschoolpercentage;
    student.studhighschoollocation =
      body.studhighschoollocation || student.studhighschoollocation;
    student.studentsecondaryschoolname =
      body.studentsecondaryschoolname || student.studentsecondaryschoolname;
    student.studentsecondaryschoolpercentage =
      body.studentsecondaryschoolpercentage ||
      student.studentsecondaryschoolpercentage;
    student.studsecondaryschoollocation =
      body.studsecondaryschoollocation || student.studsecondaryschoollocation;
    student.studprojectname = body.studprojectname || student.studprojectname;
    student.studprogramminglang =
      body.studprogramminglang || student.studprogramminglang;
    student.studprojectdecription =
      body.studprojectdecription || student.studprojectdecription;
    student.studentcertificate =
      files?.studentcertificate?.[0]?.path || student.studentcertificate;
    student.studentresume =
      files?.studentresume?.[0]?.path || student.studentresume;
    student.studentcoverletter =
      files?.studentcoverletter?.[0]?.path || student.studentcoverletter;
    student.isEmailVerified = true;
    
    // ✅ Updated logic — only replace if new files uploaded
    // studentAdhar (multiple)
    if (files?.studentAdhar?.length) {
      student.studentAdhar = files.studentAdhar.map((f) => f.path);
    }

    // studentId (multiple)
    if (files?.studentId?.length) {
      student.studentId = files.studentId.map((f) => f.path);
    }

    // 3️⃣ Save changes
    await student.save();

    // 4️⃣ Respond
    res.json({
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    console.error("Error updating student:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


//check the student and recruiter email and mobile number already exist or not
const checkStudentRecruiterExistence = async (req, res) => {
  try {
    const { email, mobileNo } = req.body;

    const emailExistsInStudents = await Student.findOne({ studemail: email });
    const emailExistsInRecruiters = await recruiter.findOne({ recemail: email });

    const mobileExistsInStudents = await Student.findOne({ studmobileno: mobileNo });
    const mobileExistsInRecruiters = await recruiter.findOne({
      $or: [
        { recmobileno: mobileNo },
        { recsecondarymobileno: mobileNo },
      ],
    });

    // 🔥 Priority mobile validation
    if (mobileExistsInStudents) {
      return res.status(400).json({
        success: false,
        message: "Mobile number already registered by Student",
        registeredBy: "Student",
      });
    }

    if (mobileExistsInRecruiters) {
      return res.status(400).json({
        success: false,
        message: "Mobile number already registered by Recruiter",
        registeredBy: "Recruiter",
      });
    }

    // 🔥 Email validation
    if (emailExistsInStudents) {
      return res.status(400).json({
        success: false,
        message: "Email already registered by Student",
        registeredBy: "Student",
      });
    }

    if (emailExistsInRecruiters) {
      return res.status(400).json({
        success: false,
        message: "Email already registered by Recruiter",
        registeredBy: "Recruiter",
      });
    }

    // ✔ Available (email & mobile are not used anywhere)
    return res.json({
      success: true,
      message: "Email and mobile are available for registration",
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};


//register student by only name and verifyied mobile number
const registerStudentMinimal = async (req, res) => {
  try {
    const { studname, studmobileno } = req.body;
    // 1️⃣ Check if mobile already exists
    const existingStudent = await Student.findOne({ studmobileno });
    if (existingStudent) {
      return res
        .status(400)
        .json({ message: "User already registered with this mobile number" });
    }

    // 2️⃣ Create new student
    const student = new Student({
      studname,
      studmobileno,
    });
    const savedStudent = await student.save();
     // 3️⃣ Generate JWT token
    const studtoken = generateToken(savedStudent._id);
    res.status(201).json({
      message: "Student registered successfully",
      student: {
        id: savedStudent._id,
        studname: savedStudent.studname,
        studmobileno: savedStudent.studmobileno,
      },
      studtoken,
    });
  } catch (error) {
    console.error("=== Registration Error ===", error);
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};



module.exports = {
  registerStudent,
  getStudents,
  getStudentById,
  updateStudentById,
  checkStudentRecruiterExistence,
  registerStudentMinimal,

};
