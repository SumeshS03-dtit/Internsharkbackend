const recruiter = require("../models/recruiterRegister");
const Student = require("../models/studentregister");
const generateToken = require("../utilis/generateToken");

//register a new recruiter
const registerRecriter = async (req, res) => {
  try {
    const files = req.files;
    const {
      recemail,
      recmobileno,
      recsecondarymobileno,
      reccompanyindustrytype,
      custom_industry_name,
    } = req.body;

    // Check if email already exists
    const existingRecruiter = await recruiter.findOne({ recemail });
    if (existingRecruiter) {
      return res.status(400).json({
        message: "User already registered with this email",
      });
    }

    // Check if mobile numbers exist in recruiter collection
    const mobileCheckConditions = [{ recmobileno }];

    // Only check secondary mobile if it's provided and not empty
    if (recsecondarymobileno && recsecondarymobileno.trim() !== "") {
      mobileCheckConditions.push({ recsecondarymobileno });
    }

    const existingRecruiterMobile = await recruiter.findOne({
      $or: mobileCheckConditions,
    });
    if (existingRecruiterMobile) {
      return res.status(400).json({
        message: "Mobile number already registered with another recruiter",
      });
    }

    // Check if mobile numbers exist in student collection
    const mobilesToCheck = [recmobileno];
    if (recsecondarymobileno && recsecondarymobileno.trim() !== "") {
      mobilesToCheck.push(recsecondarymobileno);
    }

    const existingStudentMobile = await Student.findOne({
      studmobileno: { $in: mobilesToCheck },
    });
    if (existingStudentMobile) {
      return res
        .status(400)
        .json({ message: "Mobile number already registered with a student" });
    }

    // Handle custom industry if "others" is selected
    let industryId = reccompanyindustrytype;
    if (reccompanyindustrytype === "others" && custom_industry_name) {
      const Industry = require("../models/Industrymodel");

      // Check if this custom industry already exists
      let existingIndustry = await Industry.findOne({
        name: { $regex: new RegExp(`^${custom_industry_name}$`, "i") },
      });

      if (existingIndustry) {
        // Use existing industry
        industryId = existingIndustry._id;
      } else {
        // Create new industry without image (optional for custom entries)
        const newIndustry = new Industry({
          name: custom_industry_name,
          industryimage: "uploads/default-industry.png", // You can set a default image
        });
        const savedIndustry = await newIndustry.save();
        industryId = savedIndustry._id;
      }
    }

    // Create new recruiter
    const recruter = new recruiter({
      recname: req.body.recname,
      recgender: req.body.recgender,
      recdob: req.body.recdob,
      recemail,
      recmobileno: req.body.recmobileno,
      recsecondarymobileno: req.body.recsecondarymobileno,
      recaddress: req.body.recaddress,
      recdesignation: req.body.recdesignation,
      reccompanyname: req.body.reccompanyname,
      reccompanywebsite: req.body.reccompanywebsite,
      reccompanysize: req.body.reccompanysize,
      reccompanyaddress: req.body.reccompanyaddress,
      reccompanypincode: req.body.reccompanypincode,
      reccompanyemail: req.body.reccompanyemail,
      reccompanyindustrytype: industryId, // Use the resolved industry ID
      reccompanydocumenttype: req.body.reccompanydocumenttype,
      reccompanydescription: req.body.reccompanydescription,
      reccompanycontactno: req.body.reccompanycontactno,
      reccompanydocument: files?.reccompanydocument?.[0]?.path,
      reccompanylogo: files?.reccompanylogo?.[0]?.path,
    });

    const savedRecruiter = await recruter.save();

    // Generate JWT token
    const rectoken = generateToken(savedRecruiter._id);

    res.status(201).json({
      message: "Recruiter registered successfully",
      recruiter: {
        id: savedRecruiter._id,
        recname: savedRecruiter.recname,
        recemail: savedRecruiter.recemail,
        recmobileno: savedRecruiter.recmobileno,
        recsecondarymobileno: savedRecruiter.recsecondarymobileno,
      },
      rectoken: rectoken,
    });
  } catch (error) {
    console.error("Error registering recruiter:", error);

    // ✅ If validation error, return proper message
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages });
    }

    res.status(500).json({ message: "Server error" });
  }
};

//get single recruiter by id
const getRecruiterById = async (req, res) => {
  try {
    const { id } = req.body; // get ID from request body

    if (!id) {
      return res.status(400).json({ message: "Recruiter ID is required" });
    }

    // ✅ populate here
    const recruiterData = await recruiter
      .findById(id)
      .populate("reccompanyindustrytype", "name");

    if (!recruiterData) {
      return res.status(404).json({ message: "Recruiter not found" });
    }

    res.json(recruiterData);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

//get all recruiters
const getAllRecruiters = async (req, res) => {
  try {
    const recruiters = await recruiter
      .find()
      .populate("reccompanyindustrytype", "name");
    res.json(recruiters);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

//update recruiter register detail
const updaterecruiterdetail = async (req, res) => {
  try {
    const id = req.recruiter.id; // ID from token
    const files = req.files;
    const body = req.body;

    if (!id) {
      return res.status(400).json({ message: "Recruiter ID is required" });
    }

    // ✅ Find recruiter using the model
    const recruiterData = await recruiter.findById(id);
    if (!recruiterData) {
      return res.status(404).json({ message: "Recruiter not found" });
    }

    // Update fields conditionally
    recruiterData.recname = body.recname || recruiterData.recname;
    recruiterData.recgender = body.recgender || recruiterData.recgender;
    recruiterData.recdob = body.recdob || recruiterData.recdob;
    recruiterData.recemail = body.recemail || recruiterData.recemail;
    recruiterData.recmobileno = body.recmobileno || recruiterData.recmobileno;
    recruiterData.recsecondarymobileno =
      body.recsecondarymobileno || recruiterData.recsecondarymobileno;
    recruiterData.recaddress = body.recaddress || recruiterData.recaddress;
    recruiterData.recdesignation =
      body.recdesignation || recruiterData.recdesignation;
    recruiterData.reccompanyname =
      body.reccompanyname || recruiterData.reccompanyname;
    recruiterData.reccompanywebsite =
      body.reccompanywebsite || recruiterData.reccompanywebsite;
    recruiterData.reccompanysize =
      body.reccompanysize || recruiterData.reccompanysize;
    recruiterData.reccompanyaddress =
      body.reccompanyaddress || recruiterData.reccompanyaddress;
    recruiterData.reccompanypincode =
      body.reccompanypincode || recruiterData.reccompanypincode;
    recruiterData.reccompanyemail =
      body.reccompanyemail || recruiterData.reccompanyemail;
    recruiterData.reccompanyindustrytype =
      body.reccompanyindustrytype || recruiterData.reccompanyindustrytype;
    recruiterData.reccompanydocumenttype =
      body.reccompanydocumenttype || recruiterData.reccompanydocumenttype;
    recruiterData.reccompanydescription =
      body.reccompanydescription || recruiterData.reccompanydescription;
    recruiterData.reccompanycontactno =
      body.reccompanycontactno || recruiterData.reccompanycontactno;
    recruiterData.reccompanydocument =
      files?.reccompanydocument?.[0]?.path || recruiterData.reccompanydocument;

    const newLogo = files?.reccompanylogo?.[0]?.path;
    if (newLogo) {
      recruiterData.reccompanylogo = newLogo;

      // ✅ Update all job posts with the new logo
      const Job = require("../models/jobPostModel");
      await Job.updateMany(
        { recruiter: id },
        { $set: { companylogo: newLogo } }
      );
      console.log(
        `✅ Updated company logo for all jobs posted by recruiter ${id}`
      );
    }

    // Save changes
    await recruiterData.save();

    // Response
    res.json({
      message: "Recruiter updated successfully",
      recruiter: recruiterData,
    });
  } catch (error) {
    console.error("Error updating recruiter:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

module.exports = {
  registerRecriter,
  getRecruiterById,
  getAllRecruiters,
  updaterecruiterdetail,
};
