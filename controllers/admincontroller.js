const SurgeonProfile = require("../models/surgeonprofile");
const HealthCareProfile = require("../models/hospitalProfileModel");
const JobPost = require("../models/hospitalJobPostModel");
const sign_up = require("../models/signup");
const SuccessHealthcarePayment = require("../models/healthcarePaymentSuccess");
const mongoose = require("mongoose");

const getAllSurgeons = async (req, res) => {
  try {
    const surgeons = await SurgeonProfile.find().sort({ createdAt: -1 });

    const updatedSurgeons = surgeons.map((item) => {
      const surgeonObj = item.toObject();

      if (surgeonObj.profilePicture) {
        surgeonObj.profilePicture = `http://13.203.194.88:3000/${surgeonObj.profilePicture}`;
      }

      return surgeonObj;
    });

    return res.status(200).json({
      message: "All surgeons fetched successfully",
      total: updatedSurgeons.length,
      data: updatedSurgeons
    });
  } catch (error) {
    console.error("Error fetching surgeons:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const getAllHealthCareProfiles = async (req, res) => {
  try {
    const healthcareProfiles = await HealthCareProfile.find().sort({ createdAt: -1 }).lean();

    const now = new Date();
    const updatedProfiles = await Promise.all(
      healthcareProfiles.map(async (item) => {
        const user = await sign_up.findById(item.healthcare_id).select("isSubscribed subscriptionStartDate subscriptionEndDate email mobilenumber").lean();
        const isSubscribed = user?.isSubscribed === true && user?.subscriptionEndDate && new Date(user.subscriptionEndDate) > now;

        if (item.hospitalLogo) {
          item.hospitalLogo = `http://13.203.194.88:3000/${item.hospitalLogo}`;
        }

        return {
          ...item,
          email: item.email || user?.email || '',
          phoneNumber: item.phoneNumber || user?.mobilenumber || '',
          isSubscribed: !!isSubscribed,
          subscriptionStartDate: user?.subscriptionStartDate || null,
          subscriptionEndDate: user?.subscriptionEndDate || null,
          paymentAmount: item.paymentAmount || 1500,
        };
      })
    );

    return res.status(200).json({
      message: "All healthcare profiles fetched successfully",
      total: updatedProfiles.length,
      data: updatedProfiles
    });
  } catch (error) {
    console.error("Error fetching healthcare profiles:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const collectHealthcarePayment = async (req, res) => {
  try {
    const { healthcare_id } = req.params;
    const amount = Number(req.body.amount) || 1500;

    const user = await sign_up.findById(healthcare_id);
    if (!user) {
      return res.status(404).json({ message: "Healthcare user account not found" });
    }

    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000); // 1 Month

    // Update user subscription
    user.isSubscribed = true;
    user.freetrail1month = false;
    user.freetrail2month = false;
    user.subscriptionStartDate = startDate;
    user.subscriptionEndDate = endDate;
    await user.save();

    // Update hospital paymentAmount
    await HealthCareProfile.findOneAndUpdate(
      { healthcare_id },
      { paymentAmount: amount }
    );

    // Record success payment
    await SuccessHealthcarePayment.create({
      healthcare_id,
      amount,
      orderId: "ADMIN_COLLECTED_" + Date.now(),
      paymentId: "OFFLINE_PAYMENT_" + Date.now(),
      status: "paid",
    });

    return res.status(200).json({
      success: true,
      message: `Payment of ₹${amount} received. Account activated for 1 month!`,
      subscription: {
        isSubscribed: true,
        startDate,
        endDate,
      }
    });
  } catch (error) {
    console.error("Collect Payment Error:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

const verifyHealthcareKYC = async (req, res) => {
  try {
    const { healthcare_id } = req.params;
    const isVerified = req.body.isKYCVerified === true || req.body.isKYCVerified === "true";

    const hospital = await HealthCareProfile.findOneAndUpdate(
      { healthcare_id },
      { isKYCVerified: isVerified },
      { new: true }
    );

    if (!hospital) {
      return res.status(404).json({ message: "Hospital profile not found" });
    }

    // Sync to all job posts
    await JobPost.updateMany(
      {
        $or: [
          { healthcare_id: healthcare_id },
          { healthcare_id: new mongoose.Types.ObjectId(healthcare_id) }
        ]
      },
      { $set: { isKYCVerified: isVerified } }
    );

    return res.status(200).json({
      success: true,
      message: isVerified ? "KYC Verified successfully" : "KYC Verification removed",
      isKYCVerified: isVerified,
      data: hospital
    });
  } catch (error) {
    console.error("KYC Verify Error:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

const getAllHospitalJobPosts = async (req, res) => {
  try {
    let filters = { ...req.body };

    // Convert numeric strings to numbers
    Object.keys(filters).forEach(key => {
      if (!isNaN(filters[key])) {
        filters[key] = Number(filters[key]);
      }
    });

    // Fetch job posts
    const jobPosts = await JobPost.find(filters).sort({ createdAt: -1 }).lean();

    // Add prefix to hospitalLogo
    const prefix = "http://13.203.194.88:3000/";

    const updatedPosts = jobPosts.map(post => {
      return {
        ...post,
        hospitalLogo: post.hospitalLogo
          ? prefix + post.hospitalLogo
          : null
      };
    });

    res.status(200).json({
      message: "Hospital job posts fetched successfully",
      count: updatedPosts.length,
      appliedFilters: filters,
      data: updatedPosts
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching hospital job posts",
      error: error.message
    });
  }
};




module.exports = {
  getAllSurgeons,
  getAllHealthCareProfiles,
  getAllHospitalJobPosts,
  collectHealthcarePayment,
  verifyHealthcareKYC,
};
