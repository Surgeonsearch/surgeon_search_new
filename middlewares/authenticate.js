const sign_up = require("../models/signup");

const authenticate = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const [scheme, token, ...extraParts] = authorization.split(" ");

  if (scheme !== "Bearer" || !token || extraParts.length > 0) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const user = await sign_up.findOne({ token }).select("_id type").lean();
    if (!user) {
      return res.status(401).json({ message: "Invalid or expired token." });
    }

    req.authUser = user;
    return next();
  } catch (error) {
    console.error("Authentication error:", error);
    return res.status(500).json({ message: "Unable to authenticate request." });
  }
};

module.exports = authenticate;
