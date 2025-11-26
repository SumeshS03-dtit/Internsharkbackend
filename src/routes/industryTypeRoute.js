const express = require("express");
const {
  getIndustries,
  addIndustry,
} = require("../controllers/IndustryController");

const router = express.Router();

//add industrydetail
router.post("/addindustrytype", addIndustry);
//get all industry detail
router.get("/getindustrylist", getIndustries);

module.exports = router;
