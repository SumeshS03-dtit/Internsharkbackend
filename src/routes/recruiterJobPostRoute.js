const express = require("express");
const {recruiterJobPost,getRecruiterJobs,updateJobPost,getJobById,getjobbyindustrytype} = require("../controllers/recruiterJobPostController");
const {recAuth} = require("../middlewares/recruiterprotect")
const upload = require('../middlewares/upload');


const router = express.Router();


//post new job 
router.post(
    "/recruiter-jobpost",
    recAuth,
    upload.fields([
        {name: "companylogo", maxCount: 1}
    ]),
    
    recruiterJobPost
);


//get recruiter posted jobs
router.get(
    "/jobs/:recruiterId",
    recAuth,
    getRecruiterJobs
)


//update posted job by id
router.put(
    "/job/:jobId",
    recAuth,
    upload.fields([{ name: "companylogo", maxCount: 1 }]),
    updateJobPost
)

//get specific job by id
router.get("/jobbyid/:jobId", getJobById)


//get jobs in specific industry by id
router.get("/jobs/industry/:industryid", getjobbyindustrytype)

module.exports = router;