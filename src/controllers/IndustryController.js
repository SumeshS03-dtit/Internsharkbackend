const Industry = require("../models/Industrymodel");

//add industry type
// const addIndustry = async (req, res) => {
//   try {
//     const industry = new Industry({ name: req.body.name });

//     await industry.save();
//     res.status(201).json({ message: "Industry added", industry });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

const addIndustry = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const existingIndustry = await Industry.findOne({ name });
    if (existingIndustry) {
      return res.status(400).json({ message: "Industry already exists" });
    }

    const industry = new Industry({
      name,
    });

    await industry.save();

    res.status(201).json({ message: "Industry added successfully", industry });
  } catch (error) {
    console.error("Error adding industry:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//get added industry list
const getIndustries = async (req, res) => {
  try {
    const industries = await Industry.find();
    res.json(industries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


module.exports = {
  addIndustry,
  getIndustries,
};
