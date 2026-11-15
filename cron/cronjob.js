const cron = require("node-cron");
const sign_up = require("../models/signup");
const InterviewSchedule = require("../models/InterviewScheduleModel");
const SurgeonProfile = require("../models/surgeonprofile");
const HospitalProfile = require("../models/hospitalProfileModel");
const JobApplication = require("../models/JobApplicationmodel");
const JobPost = require("../models/hospitalJobPostModel");
const { sendToUser } = require("../utils/sendNotification");
// Previous trial-expiry model imports retained for reference:
// const SuccessHealthcarePayment = require("../models/healthcarePaymentSuccess");
// const SuccessPayment = require("../models/surgeonpaymentsuccess");

const CRON_TZ = { timezone: "Asia/Kolkata" };

// ════════════════════════════════════════════════════════════════
// 🕐 1. Free Trial Expiry Check (Daily at 00:05 AM IST)
// Single indexed bulk database update
// ════════════════════════════════════════════════════════════════
cron.schedule("5 0 * * *", async () => {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    /*
    Previous one-month trial-expiry logic retained for reference:
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const paidSurgeonProfiles = await SuccessPayment.distinct("profile_id");
    const paidHealthcareOrgs = await SuccessHealthcarePayment.distinct("healthcare_id");
    const exemptIds = [...paidSurgeonProfiles, ...paidHealthcareOrgs].filter(Boolean);

    const trialResult = await sign_up.updateMany(
      {
        type: { $in: ["Surgeon", "surgeon"] },
        _id: { $nin: exemptIds },
        isSubscribed: { $ne: true },
        $or: [{ freetrail1month: true }, { freetrail2month: true }],
        createdAt: { $lte: oneMonthAgo }
      },
      { $set: { freetrail1month: false, freetrail2month: false } }
    );

    if (trialResult.modifiedCount > 0) {
      console.log(`✅ 1-month free trial expired for ${trialResult.modifiedCount} surgeons`);
    }
    */

    // 1. Expire seven-day surgeon free trials for non-subscribers.
    const trialResult = await sign_up.updateMany(
      { 
        type: { $in: ["Surgeon", "surgeon"] },
        isSubscribed: { $ne: true },
        $or: [{ freetrail1month: true }, { freetrail2month: true }],
        createdAt: { $lte: sevenDaysAgo }
      },
      { $set: { freetrail1month: false, freetrail2month: false } }
    );

    if (trialResult.modifiedCount > 0) {
      console.log(`✅ 7-day free trial expired for ${trialResult.modifiedCount} surgeons`);
    }

    // 2. Expire subscriptions whose stored end date has passed.
    const subResult = await sign_up.updateMany(
      {
        isSubscribed: true,
        subscriptionEndDate: { $lte: now }
      },
      {
        $set: {
          isSubscribed: false,
          freetrail1month: false,
          freetrail2month: false
        }
      }
    );

    if (subResult.modifiedCount > 0) {
      console.log(`🔒 Subscription expired for ${subResult.modifiedCount} users`);
    }
  } catch (error) {
    console.error("❌ Subscription lifecycle cron error:", error.message);
  }
}, CRON_TZ);

// ════════════════════════════════════════════════════════════════
// ☀️ 2. Morning Daily Interview Briefing (Daily at 8:00 AM IST)
// Reminds both Surgeon & Hospital about today's scheduled interview
// ════════════════════════════════════════════════════════════════
cron.schedule("0 8 * * *", async () => {
  try {
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const todayEnd = new Date(now.setHours(23, 59, 59, 999));

    const interviewsToday = await InterviewSchedule.find({
      interviewDate: { $gte: todayStart, $lte: todayEnd },
      isinterviewclosed: false,
      remindersSent: { $ne: "today_briefing" }, // ✅ Deduplication guard
    }).lean();

    for (const item of interviewsToday) {
      const timeStr = item.startTime ? ` at ${item.startTime}` : "";

      // Notify Surgeon
      if (item.surgeonprofile_id) {
        await sendToUser(
          item.surgeonprofile_id.toString(),
          "Interview Today! ⏰",
          `Reminder: Your interview is scheduled today${timeStr}. Good luck!`,
          { type: "interview_today", job_id: String(item.job_id) }
        );
      }

      // Notify Healthcare Organization
      if (item.healthcare_id) {
        const surgeon = await SurgeonProfile.findOne({
          profile_id: item.surgeonprofile_id,
        }).select("fullName").lean();

        const surgeonName = surgeon?.fullName ? ` with ${surgeon.fullName}` : "";

        await sendToUser(
          item.healthcare_id.toString(),
          "Interview Today! ⏰",
          `Reminder: You have an interview${surgeonName} scheduled today${timeStr}.`,
          { type: "healthcare_interview_today", job_id: String(item.job_id) }
        );
      }

      // Mark as notified for today's briefing
      await InterviewSchedule.updateOne(
        { _id: item._id },
        { $addToSet: { remindersSent: "today_briefing" } }
      );
    }

    if (interviewsToday.length > 0) {
      console.log(`📊 Sent morning interview briefing for ${interviewsToday.length} interview(s)`);
    }
  } catch (error) {
    console.error("❌ 8 AM morning briefing cron error:", error.message);
  }
}, CRON_TZ);

// ════════════════════════════════════════════════════════════════
// 📅 3. Multi-Day Advance Reminders (Daily at 9:00 AM IST)
// Handles 3-day and 1-day advance interview reminders
// ════════════════════════════════════════════════════════════════
cron.schedule("0 9 * * *", async () => {
  try {
    const now = new Date();

    // ── Interviews in 3 Days ──
    const threeDaysDate = new Date(now);
    threeDaysDate.setDate(threeDaysDate.getDate() + 3);
    const start3d = new Date(threeDaysDate.setHours(0, 0, 0, 0));
    const end3d = new Date(threeDaysDate.setHours(23, 59, 59, 999));

    const interviews3d = await InterviewSchedule.find({
      interviewDate: { $gte: start3d, $lte: end3d },
      isinterviewclosed: false,
      remindersSent: { $ne: "3d" },
    }).lean();

    for (const item of interviews3d) {
      if (item.surgeonprofile_id) {
        await sendToUser(
          item.surgeonprofile_id.toString(),
          "Interview Reminder 📅",
          "Reminder: Your interview is scheduled in 3 days. Please prepare accordingly.",
          { type: "interview_reminder_3d", job_id: String(item.job_id) }
        );
      }
      if (item.healthcare_id) {
        await sendToUser(
          item.healthcare_id.toString(),
          "Interview Reminder 📅",
          "Reminder: You have an interview scheduled in 3 days.",
          { type: "interview_reminder_3d", job_id: String(item.job_id) }
        );
      }
      await InterviewSchedule.updateOne(
        { _id: item._id },
        { $addToSet: { remindersSent: "3d" } }
      );
    }

    // ── Interviews Tomorrow (1 Day Before) ──
    const tomorrowDate = new Date(now);
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const startTomorrow = new Date(tomorrowDate.setHours(0, 0, 0, 0));
    const endTomorrow = new Date(tomorrowDate.setHours(23, 59, 59, 999));

    const interviewsTomorrow = await InterviewSchedule.find({
      interviewDate: { $gte: startTomorrow, $lte: endTomorrow },
      isinterviewclosed: false,
      remindersSent: { $ne: "1d" },
    }).lean();

    for (const item of interviewsTomorrow) {
      if (item.surgeonprofile_id) {
        await sendToUser(
          item.surgeonprofile_id.toString(),
          "Interview Tomorrow! ⏰",
          "Reminder: Your interview is scheduled tomorrow. Good luck!",
          { type: "interview_reminder_1d", job_id: String(item.job_id) }
        );
      }
      if (item.healthcare_id) {
        await sendToUser(
          item.healthcare_id.toString(),
          "Interview Tomorrow! ⏰",
          "Reminder: You have an interview scheduled tomorrow.",
          { type: "interview_reminder_1d", job_id: String(item.job_id) }
        );
      }
      await InterviewSchedule.updateOne(
        { _id: item._id },
        { $addToSet: { remindersSent: "1d" } }
      );
    }
  } catch (error) {
    console.error("❌ 9 AM interview reminder cron error:", error.message);
  }
}, CRON_TZ);

// ════════════════════════════════════════════════════════════════
// 📋 4. Applicant Status Update (Mon, Wed, Fri at 10:00 AM IST)
// Aggregates pending applicants efficiently via MongoDB
// ════════════════════════════════════════════════════════════════
cron.schedule("0 10 * * 1,3,5", async () => {
  try {
    const pendingSummary = await JobApplication.aggregate([
      { $match: { status: "Applied" } },
      { $group: { _id: "$healthcare_id", count: { $sum: 1 } } },
      { $match: { _id: { $ne: null } } },
    ]);

    for (const item of pendingSummary) {
      await sendToUser(
        item._id.toString(),
        "Applicant Review Reminder 📋",
        `You have ${item.count} pending application(s) awaiting review. Update their status now.`,
        { type: "applicant_status_reminder" }
      );
    }

    if (pendingSummary.length > 0) {
      console.log(`📊 Sent review reminders to ${pendingSummary.length} healthcare organization(s)`);
    }
  } catch (error) {
    console.error("❌ Applicant reminder cron error:", error.message);
  }
}, CRON_TZ);

// ════════════════════════════════════════════════════════════════
// 👤 5. Profile Completion & Inactivity (Daily at 10:00 AM IST)
// Uses single indexed distinct queries instead of N+1 database loops
// ════════════════════════════════════════════════════════════════
cron.schedule("0 10 * * *", async () => {
  try {
    // ── 1. Surgeons with Incomplete Profiles (2 queries total) ──
    const profiledSurgeonIds = await SurgeonProfile.distinct("profile_id");
    const incompleteSurgeons = await sign_up
      .find({
        type: "Surgeon",
        _id: { $nin: profiledSurgeonIds },
      })
      .select("_id")
      .lean();

    for (const surgeon of incompleteSurgeons) {
      await sendToUser(
        surgeon._id.toString(),
        "Complete Your Profile 📝",
        "Complete your profile to unlock all features and improve your visibility to healthcare organizations.",
        { type: "profile_incomplete" }
      );
    }

    // ── 2. Healthcare Orgs with Incomplete Profiles (2 queries total) ──
    const profiledHealthcareIds = await HospitalProfile.distinct("healthcare_id");
    const incompleteHealthcare = await sign_up
      .find({
        type: "Healthcare Organizations",
        _id: { $nin: profiledHealthcareIds },
      })
      .select("_id")
      .lean();

    for (const org of incompleteHealthcare) {
      await sendToUser(
        org._id.toString(),
        "Complete Your Profile 🏥",
        "Complete your profile to start hiring qualified surgeons.",
        { type: "healthcare_profile_incomplete" }
      );
    }

    // ── 3. Healthcare Orgs with 0 Job Postings ──
    const orgsWithJobs = await JobPost.distinct("healthcare_id");
    const orgsWithoutJobs = profiledHealthcareIds.filter(
      (id) => !orgsWithJobs.some((jobOrgId) => String(jobOrgId) === String(id))
    );

    for (const orgId of orgsWithoutJobs) {
      if (orgId) {
        await sendToUser(
          orgId.toString(),
          "Post Your First Job 📋",
          "Create your first job posting to attract qualified surgeon applicants.",
          { type: "healthcare_no_jobs" }
        );
      }
    }

    // ── 4. Surgeons Who Haven't Applied to Any Jobs ──
    const applicants = await JobApplication.distinct("surgeonprofile_id");
    const surgeonsWithNoApplications = profiledSurgeonIds.filter(
      (id) => !applicants.some((appId) => String(appId) === String(id))
    );

    for (const surgeonId of surgeonsWithNoApplications) {
      if (surgeonId) {
        await sendToUser(
          surgeonId.toString(),
          "Explore Job Opportunities 🔍",
          "You haven't applied for any jobs yet. Explore and apply for available opportunities.",
          { type: "no_jobs_applied" }
        );
      }
    }
  } catch (error) {
    console.error("❌ Profile reminder cron error:", error.message);
  }
}, CRON_TZ);

// ════════════════════════════════════════════════════════════════
// ✅ 6. Post-Interview Follow-up (Daily at 6:00 PM IST)
// ════════════════════════════════════════════════════════════════
cron.schedule("0 18 * * *", async () => {
  try {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const startOfYesterday = new Date(yesterday.setHours(0, 0, 0, 0));
    const endOfYesterday = new Date(yesterday.setHours(23, 59, 59, 999));

    const interviews = await InterviewSchedule.find({
      interviewDate: { $gte: startOfYesterday, $lte: endOfYesterday },
      isinterviewclosed: false,
      remindersSent: { $ne: "followup" }, // ✅ Deduplication guard
    }).lean();

    for (const interview of interviews) {
      if (interview.surgeonprofile_id) {
        await sendToUser(
          interview.surgeonprofile_id.toString(),
          "Interview Follow-Up ✅",
          "Did you attend your interview? Please update your interview status.",
          { type: "interview_status_update", job_id: String(interview.job_id) }
        );
      }
      await InterviewSchedule.updateOne(
        { _id: interview._id },
        { $addToSet: { remindersSent: "followup" } }
      );
    }
  } catch (error) {
    console.error("❌ Post-interview follow-up cron error:", error.message);
  }
}, CRON_TZ);
