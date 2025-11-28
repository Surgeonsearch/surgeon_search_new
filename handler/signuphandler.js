const sign_up = require("../models/signup");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { sendOTP } = require("../utils/mail");
const HospitalProfile = require("../models/hospitalProfileModel");
const SurgeonProfile = require("../models/surgeonprofile");

//Signup Handler
const signup = async (body) => {
  const { type, fullname, email, password,mobilenumber } = body;
  const existingUser = await sign_up.findOne({ email });
  if (existingUser) {
    return { code: 400, error: "User already exists" };
  }
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  // Generate OTP (4-digit)
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  const token = crypto.randomBytes(16).toString("hex");
  // Save user with OTP (not verified yet)
  const user = new sign_up({
    type,
    fullname,
    email,
    password: hashedPassword,
    mobilenumber,
    token,
    otp,
    isVerified: false,
    freetrail2month: true,
  });
  await user.save();

  // Send OTP email
  await sendOTP(email, otp);
  return {
    code: 200,
    data: { message: "Signup successful", email },
  };
};

//Signin Handler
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

  return {
    code: 200,
    data: {
      message: "Signin successful",
      user: {
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        mobilenumber: user.mobilenumber,
        type: user.type,
        freetrail2month:user.freetrail2month,
        healthprofile: hasHealthProfile,
        surgeonprofile: hasSurgeonProfile,  // <-- Added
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

module.exports = { signup, signin,verifyOTP};
