const Payment = require("../models/paymentmodel");
const razorpay = require("../config/razorpay");
const TempPayment = require("../models/paymentmodel");              
const SuccessHealthcarePayment = require("../models/healthcarePaymentSuccess");
const SuccessPayment = require("../models/surgeonpaymentsuccess");  


exports.createOrder = async (req, res) => {
  try {
    const options = {
      amount: 600 * 100, // Razorpay accepts paise
      currency: "INR",
      receipt: "receipt_001",
    };

    const order = await razorpay.orders.create(options);

    const payment = await Payment.create({
      amount: 600,
      currency: "INR",
      orderId: order.id,
      status: "created",
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: 600,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error: "Something went wrong" });
  }
};

exports.hospitalpayments = async (req, res) => {
  try {
    // get price from FE 
    const amount = req.body.amount; // Example: 600, 1200, 999 etc.

    if (!amount) {
      return res.status(400).json({ success: false, message: "Amount is required" });
    }

    const options = {
      amount: amount * 100,  // convert rupees to paise
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);

    // save in DB
    await Payment.create({
      amount,
      currency: "INR",
      orderId: order.id,
      status: "created",
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: amount,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.log("Payment Create Error:", error);
    res.status(500).json({ success: false, error: "Something went wrong" });
  }
};


const crypto = require("crypto");  
const { key_secret } = require("../config/razorpay");

exports.surgeonverifyPayment = async (req, res) => {
  try {
    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature,
      profile_id 
    } = req.body;

    if (!profile_id) {
      return res.status(400).json({
        success: false,
        message: "profile_id is required"
      });
    }

    // Razorpay signature check
    const sign = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSign = crypto
      .createHmac("sha256", key_secret)       // <-- use secret from config
      .update(sign)
      .digest("hex");

    // FAILED SIGNATURE
    if (expectedSign !== razorpay_signature) {
      await TempPayment.findOneAndUpdate(
        { orderId: razorpay_order_id },
        {
          paymentId: razorpay_payment_id,
          profile_id,
          status: "failed",
        }
      );

      return res.status(400).json({
        success: false,
        message: "Invalid signature (Payment Failed)"
      });
    }

    // SUCCESS SIGNATURE - update temp
    const updatedTemp = await TempPayment.findOneAndUpdate(
      { orderId: razorpay_order_id },
      {
        paymentId: razorpay_payment_id,
        profile_id,
        status: "paid",
      },
      { new: true }
    );

    // Create success record
    await SuccessPayment.create({
      profile_id,
      amount: updatedTemp?.amount || 0,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: "paid",
    });

    return res.json({
      success: true,
      message: "Payment verified and stored successfully"
    });

  } catch (error) {
    console.log("Verify Error:", error);
    return res.status(500).json({
      success: false,
      error: "Something went wrong"
    });
  }
};


exports.verifyPaymentHealthcare = async (req, res) => {
  try {
    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature,
      healthcare_id,
      amount
    } = req.body;

    if (!healthcare_id) {
      return res.status(400).json({
        success: false,
        message: "healthcare_id is required"
      });
    }

    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSign = crypto
      .createHmac("sha256", key_secret)
      .update(sign)
      .digest("hex");

    if (expectedSign !== razorpay_signature) {

      await TempPayment.findOneAndUpdate(
        { orderId: razorpay_order_id },
        {
          paymentId: razorpay_payment_id || null,
          healthcare_id: healthcare_id,
          status: "failed"
        }
      );

      return res.status(400).json({
        success: false,
        message: "Invalid signature (Payment Failed)"
      });
    }

    // 1. Update TEMP collection
    const updatedTemp = await TempPayment.findOneAndUpdate(
      { orderId: razorpay_order_id },
      {
        paymentId: razorpay_payment_id,
        healthcare_id: healthcare_id,
        status: "paid"
      },
      { new: true }
    );

    // 2. If no temp record exists, create one
    const tempRecord = updatedTemp || await TempPayment.create({
      healthcare_id: healthcare_id,
      amount: amount || 0,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: "paid"
    });

    // 3. Insert into HEALTHCARE SUCCESS collection
    await SuccessHealthcarePayment.create({
      healthcare_id: healthcare_id,
      amount: tempRecord.amount,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: "paid"
    });

    return res.json({
      success: true,
      message: "Healthcare payment verified and saved successfully"
    });

  } catch (error) {
    console.log("Healthcare Verify Error:", error);
    return res.status(500).json({
      success: false,
      error: "Something went wrong"
    });
  }
};
