const cron = require("node-cron")
const JobPost = require("../models/hospitalJobPostModel")

// runs every day at 12 AM
cron.schedule("0 0 * * *", async () => {
  try {
    const today = new Date()

    await JobPost.updateMany(
      {
        applicationDeadline: { $lt: today },
        status: { $ne: "closed" }
      },
      { $set: { status: "closed" } }
    )

    console.log("Expired jobs marked as closed")

  } catch (err) {
    console.log("Cron job error", err)
  }
})
