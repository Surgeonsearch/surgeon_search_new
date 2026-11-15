const { signup, signin,verifyOTP, googleSignin } = require("../handler/signuphandler");
const sign_up = require("../models/signup");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { sendOTP } = require("../utils/mail"); 


const signupController = async (req, res) => {
  try {
    const { code, data, error } = await signup(req.body);
    return res.status(code).json({ data, error });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const signinController = async (req, res) => {
  try {
    const { code, data, error } = await signin(req.body);
    return res.status(code).json({ data, error });
  } catch (err) {
    console.error("Signin error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const googleSigninController = async (req, res) => {
  try {
    const { code, data, error } = await googleSignin(req.body);
    return res.status(code).json({ data, error });
  } catch (err) {
    console.error("Google Signin error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const verify = async (req, res) => {
  const { code, data, error } = await verifyOTP(req.body);
  res.status(code).json({ data, error });
};

const forgotPasswordController = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await sign_up.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    user.otp = otp;
    await user.save();

    await sendOTP(email, otp);

    return res.status(200).json({
      message: "OTP sent to email for password reset",
    });
  } catch (err) {
    console.error("Forgot Password Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ✅ 2. VERIFY RESET OTP
const verifyResetOTPController = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP required" });
    }

    const user = await sign_up.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    return res.status(200).json({
      message: "OTP verified successfully",
    });
  } catch (err) {
    console.error("Verify Reset OTP Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ✅ 3. RESET PASSWORD
const resetPasswordController = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: "All fields required" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const user = await sign_up.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.otp = null;
    await user.save();

    return res.status(200).json({
      message: "Password reset successfully",
    });
  } catch (err) {
    console.error("Reset Password Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteAccountController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "User id is required" });
    }

    const user = await sign_up.findById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    await sign_up.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Account deleted successfully",
    });
  } catch (err) {
    console.error("Delete Account Error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


module.exports = { signupController, signinController,verify,forgotPasswordController,
  verifyResetOTPController,
  resetPasswordController,deleteAccountController, googleSigninController, };
