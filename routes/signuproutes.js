const express = require('express');
const routes = express.Router();
const { signupController, signinController,verify,forgotPasswordController,
  verifyResetOTPController,
  resetPasswordController, } = require('../controllers/signupcontroller');
routes.post('/signup', signupController);
routes.post('/signin', signinController);
routes.post('/otp/verify', verify);
routes.post("/password/forgot", forgotPasswordController);
routes.post("/password/otp-verify", verifyResetOTPController);
routes.post("/password/reset", resetPasswordController);
module.exports = routes;
