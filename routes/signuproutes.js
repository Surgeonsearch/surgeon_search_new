const express = require('express');
const routes = express.Router();
const { signupController, signinController,verify,forgotPasswordController,
  verifyResetOTPController,deleteAccountController,
  resetPasswordController, googleSigninController } = require('../controllers/signupcontroller');
routes.post('/signup', signupController);
routes.post('/signin', signinController);
routes.post('/google-signin', googleSigninController);
routes.post('/otp/verify', verify);
routes.post("/password/forgot", forgotPasswordController);
routes.post("/password/otp-verify", verifyResetOTPController);
routes.post("/password/reset", resetPasswordController);
routes.delete("/account/delete/:id", deleteAccountController);
module.exports = routes;
