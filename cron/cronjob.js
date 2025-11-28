const cron = require("node-cron");
const sign_up = require("../models/signup");

// Runs every 1 minute (24/7)
cron.schedule("* * * * *", async () => {
  console.log("Checking Free Trial Expiry...");

  const currentDate = new Date();

  // Find only users with trial ACTIVE
  const users = await sign_up.find({
    freetrail2month: true
  });

  for (let user of users) {
    const createdDate = new Date(user.createdAt);

    // Add 2 months
    const twoMonthsLater = new Date(createdDate);
    twoMonthsLater.setMonth(twoMonthsLater.getMonth() + 2);

    // If expired
    if (currentDate >= twoMonthsLater) {
      user.freetrail2month = false;
      await user.save();

      console.log(`Free Trial Expired for: ${user.email}`);
    }
  }
});
