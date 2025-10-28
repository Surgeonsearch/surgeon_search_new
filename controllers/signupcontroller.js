const { signup, signin,verifyOTP } = require("../handler/signuphandler");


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

const verify = async (req, res) => {
  const { code, data, error } = await verifyOTP(req.body);
  res.status(code).json({ data, error });
};

module.exports = { signupController, signinController,verify };
