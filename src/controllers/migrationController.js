const Job = require("../models/jobPostModel");

// Migration to move field of study from requiredskills to fieldofstudy
const migrateFieldOfStudy = async (req, res) => {
  try {
    // Get all jobs that don't have fieldofstudy set
    const jobs = await Job.find({
      $or: [
        { fieldofstudy: { $exists: false } },
        { fieldofstudy: null },
        { fieldofstudy: "" },
        { companystate: { $exists: false } },
        { companystate: null },
        { companystate: "" },
      ],
    });

    console.log(`Found ${jobs.length} jobs to migrate`);

    let updatedCount = 0;

    for (const job of jobs) {
      let updated = false;

      // Migrate field of study from requiredskills
      if (
        (!job.fieldofstudy || job.fieldofstudy === "") &&
        job.requiredskills &&
        job.requiredskills.length > 0
      ) {
        const potentialFieldOfStudy = job.requiredskills[0];
        job.fieldofstudy = potentialFieldOfStudy;
        updated = true;
        console.log(
          `Updated job ${job._id}: fieldofstudy = ${potentialFieldOfStudy}`
        );
      }

      // Add default companystate if missing
      if (!job.companystate || job.companystate === "") {
        // Try to infer state from city name
        const city = (job.companycity || "").toLowerCase();

        if (city.includes("chennai")) {
          job.companystate = "Tamil Nadu";
          updated = true;
          console.log(
            `Updated job ${job._id}: companystate = Tamil Nadu (Chennai)`
          );
        } else if (
          city.includes("godavari") ||
          city.includes("visakhapatnam") ||
          city.includes("vijayawada")
        ) {
          job.companystate = "Andhra Pradesh";
          updated = true;
          console.log(`Updated job ${job._id}: companystate = Andhra Pradesh`);
        } else if (job.companycity) {
          // Set Tamil Nadu as default for unknown cities
          job.companystate = "Tamil Nadu";
          updated = true;
          console.log(
            `Updated job ${job._id}: companystate = Tamil Nadu (default for ${job.companycity})`
          );
        } else {
          // No city at all, set a default
          job.companystate = "Tamil Nadu";
          updated = true;
          console.log(
            `Updated job ${job._id}: companystate = Tamil Nadu (no city)`
          );
        }
      }

      if (updated) {
        await job.save();
        updatedCount++;
      }
    }

    res.json({
      message: "Migration completed",
      totalJobs: jobs.length,
      updatedJobs: updatedCount,
    });
  } catch (error) {
    console.error("Migration error:", error);
    res.status(500).json({
      message: "Migration failed",
      error: error.message,
    });
  }
};

// Manual update endpoint - update specific job's field of study and location
const updateJobFieldOfStudy = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { fieldofstudy, companystate, companycity } = req.body;

    if (!jobId) {
      return res.status(400).json({
        message: "Job ID is required",
      });
    }

    const updateData = {};
    if (fieldofstudy) updateData.fieldofstudy = fieldofstudy;
    if (companystate) updateData.companystate = companystate;
    if (companycity) updateData.companycity = companycity;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "At least one field to update is required",
      });
    }

    const job = await Job.findByIdAndUpdate(jobId, updateData, { new: true });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({
      message: "Update failed",
      error: error.message,
    });
  }
};

module.exports = {
  migrateFieldOfStudy,
  updateJobFieldOfStudy,
};
