const sign_up = require("../models/signup");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { sendOTP } = require("../utils/mail");
const HospitalProfile = require("../models/hospitalProfileModel");
const SurgeonProfile = require("../models/surgeonprofile");
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client();

// Helper to evaluate access and subscription validity in real-time
const evaluateSubscriptionStatus = async (user) => {
  const now = new Date();
  // Previous one-month trial duration retained for reference:
  // const trialDurationMs = 30 * 24 * 60 * 60 * 1000;
  const trialDurationMs = 7 * 24 * 60 * 60 * 1000;
  const accountAgeMs = now - new Date(user.createdAt || now);
  
  const isSurgeon = user.type === "Surgeon" || user.type === "surgeon";

  // Previous trial check retained for reference:
  // const isTrialActive = isSurgeon && user.freetrail1month !== false && accountAgeMs < trialDurationMs;

  // Paid subscriptions are valid through their stored end date.
  const isSubscriptionActive = user.isSubscribed === true && 
    user.subscriptionEndDate && 
    new Date(user.subscriptionEndDate) > now;

  // The seven-day free trial is only for surgeons and starts at account creation.
  const isTrialActive = isSurgeon &&
    !isSubscriptionActive &&
    user.freetrail1month !== false &&
    accountAgeMs < trialDurationMs;

  const hasAccess = isTrialActive || isSubscriptionActive;

  // Lazily update state in DB if trial or subscription has expired
  let needsUpdate = false;
  if (!isTrialActive && user.freetrail1month !== false && !isSubscriptionActive && isSurgeon) {
    user.freetrail1month = false;
    user.freetrail2month = false;
    needsUpdate = true;
  }
  if (!isSubscriptionActive && user.isSubscribed === true) {
    user.isSubscribed = false;
    needsUpdate = true;
  }
  if (needsUpdate) {
    await user.save();
  }

  return {
    isTrialActive,
    isSubscriptionActive,
    hasAccess,
  };
};

// Signup Handler
const signup = async (body) => {
  const { type, fullname, email, password, mobilenumber } = body;
  const existingUser = await sign_up.findOne({ email });
  if (existingUser) {
    return { code: 400, error: "User already exists" };
  }
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  // Generate OTP (4-digit)
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  const token = crypto.randomBytes(16).toString("hex");

  const isSurgeon = type === "Surgeon" || type === "surgeon";

  const user = new sign_up({
    type,
    fullname,
    email,
    password: hashedPassword,
    mobilenumber,
    token,
    otp,
    isVerified: false,
    freetrail1month: isSurgeon ? true : false,
    freetrail2month: isSurgeon ? true : false,
    isSubscribed: false,
  });
  await user.save();

  // Send OTP email
  await sendOTP(email, otp);
  return {
    code: 200,
    data: { message: "Signup successful", email },
  };
};

// Signin Handler
const signin = async (body) => {
  const { email, password } = body;
  const user = await sign_up.findOne({ email });
  if (!user) {
    return { code: 400, error: "Invalid credentials" };
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return { code: 400, error: "Invalid credentials" };
  }

  const newToken = crypto.randomBytes(16).toString("hex");
  user.token = newToken;
  await user.save();

  // Evaluate real-time subscription status
  const { isTrialActive, isSubscriptionActive, hasAccess } = await evaluateSubscriptionStatus(user);

  // Hospital profile check
  const healthProfile = await HospitalProfile.findOne({
    healthcare_id: user._id,
  });
  const hasHealthProfile = !!healthProfile;

  // Surgeon profile check
  const surgeonProfile = await SurgeonProfile.findOne({
    profile_id: user._id,
  });
  const hasSurgeonProfile = !!surgeonProfile;

  const isSurgeon = user.type === "Surgeon" || user.type === "surgeon";
  const isKYCVerified = healthProfile?.isKYCVerified === true;
  const effectiveAccess = isSurgeon ? hasAccess : (isSubscriptionActive && isKYCVerified);

  return {
    code: 200,
    data: {
      message: "Signin successful",
      token: user.token,
      user: {
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        mobilenumber: user.mobilenumber,
        type: user.type,
        freetrail1month: isTrialActive,
        freetrail2month: effectiveAccess, // Backward-compatibility alias
        isSubscribed: isSubscriptionActive,
        isKYCVerified: isKYCVerified,
        subscriptionStartDate: user.subscriptionStartDate || null,
        subscriptionEndDate: user.subscriptionEndDate || null,
        hasAccess: effectiveAccess,
        healthprofile: hasHealthProfile,
        surgeonprofile: hasSurgeonProfile,
      },
    },
  };
};

const verifyOTP = async (body) => {
  const { email, otp } = body;
  const user = await sign_up.findOne({ email });
  if (!user) {
    return { code: 400, error: "User not found" };
  }
  if (user.otp !== otp) {
    return { code: 400, error: "Invalid OTP" };
  }
  user.isVerified = true;
  user.otp = null;
  await user.save();
  return { code: 200, data: { message: "Email verified successfully" } };
};

// Google Signin Handler
const googleSignin = async (body) => {
  const { email: clientEmail, fullname, googleId, idToken, type = "surgeon" } = body;
  
  let email = clientEmail;

  if (idToken) {
    try {
      const ticket = await client.verifyIdToken({
        idToken: idToken,
        audience: '692027562141-g1i83eh2gdq3kkck0qo8b6bemerj6vfn.apps.googleusercontent.com', 
      });
      const payload = ticket.getPayload();
      email = payload['email'];
    } catch (err) {
      console.error("Token verification failed:", err);
    }
  }
  
  let user = await sign_up.findOne({ email });
  
  if (!user) {
    const isSurgeon = type === "Surgeon" || type === "surgeon";
    const token = crypto.randomBytes(16).toString("hex");
    user = new sign_up({
      type,
      fullname,
      email,
      password: "google_account",
      token,
      isVerified: true,
      freetrail1month: isSurgeon ? true : false,
      freetrail2month: isSurgeon ? true : false,
      isSubscribed: false,
    });
    await user.save();
  } else {
    const newToken = crypto.randomBytes(16).toString("hex");
    user.token = newToken;
    await user.save();
  }

  const { isTrialActive, isSubscriptionActive, hasAccess } = await evaluateSubscriptionStatus(user);

  const healthProfile = await HospitalProfile.findOne({
    healthcare_id: user._id,
  });
  const hasHealthProfile = !!healthProfile;

  const surgeonProfile = await SurgeonProfile.findOne({
    profile_id: user._id,
  });
  const hasSurgeonProfile = !!surgeonProfile;

  const isSurgeon = user.type === "Surgeon" || user.type === "surgeon";
  const isKYCVerified = healthProfile?.isKYCVerified === true;
  const effectiveAccess = isSurgeon ? hasAccess : (isSubscriptionActive && isKYCVerified);

  return {
    code: 200,
    data: {
      message: "Google Signin successful",
      user: {
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        mobilenumber: user.mobilenumber,
        type: user.type,
        freetrail1month: isTrialActive,
        freetrail2month: effectiveAccess,
        isSubscribed: isSubscriptionActive,
        isKYCVerified: isKYCVerified,
        subscriptionStartDate: user.subscriptionStartDate || null,
        subscriptionEndDate: user.subscriptionEndDate || null,
        hasAccess: effectiveAccess,
        healthprofile: hasHealthProfile,
        surgeonprofile: hasSurgeonProfile,
      },
      token: user.token,
    },
  };
};

module.exports = { signup, signin, verifyOTP, googleSignin };
