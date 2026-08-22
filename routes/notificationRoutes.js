const express = require('express');
const router = express.Router();
const { registerToken, unregisterToken } = require('../controllers/notificationController');

router.post('/register-token', registerToken);
router.delete('/unregister-token', unregisterToken);

module.exports = router;
