const express = require('express');
const routes = express.Router();
const { signupController, signinController,verify } = require('../controllers/signupcontroller');
routes.post('/signup', signupController);
routes.post('/signin', signinController);
routes.post('/otp/verify', verify);
module.exports = routes;
