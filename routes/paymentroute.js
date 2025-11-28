const express = require("express");
const { createOrder,hospitalpayments,surgeonverifyPayment,verifyPaymentHealthcare } = require("../controllers/paymentcontroller");
const router = express.Router();

router.post("/surgeonorder", createOrder); 
router.post("/hospitalorder", hospitalpayments);
router.post("/surgeonverify", surgeonverifyPayment);
router.post("/healthcareverify", verifyPaymentHealthcare);

module.exports = router;
