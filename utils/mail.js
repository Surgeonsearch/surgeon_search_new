/* const nodemailer = require("nodemailer");
const { google } = require("googleapis");

const CLIENT_ID = "725797389420-vg3ec3iff40niu7qppv7mriri1e4hssi.apps.googleusercontent.com";
const CLIENT_SECRET = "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";
const REDIRECT_URI = "https://developers.google.com/oauthplayground";
const REFRESH_TOKEN = "1//04bH6yVoGzZY9CgYIARAAGAQSNwF-L9IriIqa7yUoPXA_z0A_BvPiUHK8CBe_CC_qJ_kRD9g7FTakQtfKY9llmmw5T3ov4YnO1mU";

const oAuth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
oAuth2Client.setCredentials({ refresh_token: REFRESH_TOKEN });

const sendOTP = async (email, otp) => {
  try {
    const accessToken = await oAuth2Client.getAccessToken();

    const transporter = nodemailer.createTransport({
      service: "gmail", //  keep this as "gmail" (not your email address)
      auth: {
        type: "OAuth2",
        user: "sudharsanpv91@gmail.com", //  same Gmail used to generate OAuth credentials
        clientId: CLIENT_ID,
        clientSecret: CLIENT_SECRET,
        refreshToken: REFRESH_TOKEN,
        accessToken: accessToken.token, //  use `.token` here
      },
    });

    const mailOptions = {
      from: '"Surgeon Search" <sudharsanpv91@gmail.com>',
      to: email,
      subject: "Email Verification - Surgeon Search",
      text: `Your OTP for account verification is ${otp}. It is valid for 10 minutes.`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP sent successfully to ${email}`);
  } catch (error) {
    console.error("Error sending OTP:", error.message);
    throw new Error("Failed to send OTP");
  }
};

module.exports = { sendOTP };
 */

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "elango.sofficial@gmail.com", 
    pass: "fpyr htwm fsqf pqxq",
  },
});

const sendOTP = async (email, otp) => {
  const mailOptions = {
    from: '"Surgeon Search" <elango.sofficial@gmail.com>',
    to: email,
    subject: "Email Verification - Surgeon Search",
    text: `Your OTP for account verification is ${otp}. It is valid for 10 minutes.`, 
  };

  await transporter.sendMail(mailOptions);
  console.log(`✅ OTP sent successfully to ${email}`);
};

module.exports = { sendOTP };
