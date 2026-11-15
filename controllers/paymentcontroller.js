const crypto = require("crypto");
const Payment = require("../models/paymentmodel");
const TempPayment = require("../models/paymentmodel");
const SuccessHealthcarePayment = require("../models/healthcarePaymentSuccess");
const SuccessPayment = require("../models/surgeonpaymentsuccess");
const sign_up = require("../models/signup");
const razorpay = require("../config/razorpay");

// // Surgeon Plan: ₹400 / 1 Month
// const SURGEON_PLAN_AMOUNT = 400;
// Surgeon Plan: ₹291 / 6 Calendar Months
const SURGEON_PLAN_AMOUNT = 291;
// Hospital Plan: ₹1500 / 1 Month
const HOSPITAL_PLAN_AMOUNT = 1500;

const addCalendarMonths = (date, months) => {
  const result = new Date(date);
  const dayOfMonth = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDayOfMonth = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(dayOfMonth, lastDayOfMonth));
  return result;
};

exports.createOrder = async (req, res) => {
  try {
    const amount = SURGEON_PLAN_AMOUNT;
    const options = {
      amount: amount * 100, // in paise: 175000 paise
      currency: "INR",
      receipt: "receipt_surgeon_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);

    await Payment.create({
      amount: amount,
      currency: "INR",
      orderId: order.id,
      status: "created",
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: amount,
      currency: "INR",
      key: process.env.RAZORPAY_KEY_ID || razorpay.key_id,
    });
  } catch (error) {
    console.error("Surgeon Create Order Error:", error);
    res.status(500).json({ success: false, error: "Something went wrong" });
  }
};

exports.hospitalpayments = async (req, res) => {
  try {
    const amount = req.body.amount || HOSPITAL_PLAN_AMOUNT;

    const options = {
      amount: amount * 100, // in paise: 550000 paise
      currency: "INR",
      receipt: "receipt_hospital_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);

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
      currency: "INR",
      key: process.env.RAZORPAY_KEY_ID || razorpay.key_id,
    });
  } catch (error) {
    console.error("Hospital Payment Create Error:", error);
    res.status(500).json({ success: false, error: "Something went wrong" });
  }
};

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

    const secret = process.env.RAZORPAY_KEY_SECRET || razorpay.key_secret;
    const sign = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSign = crypto
      .createHmac("sha256", secret)
      .update(sign)
      .digest("hex");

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

    // Success signature: update temp payment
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
      amount: updatedTemp?.amount || SURGEON_PLAN_AMOUNT,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: "paid",
    });

    // // 1 Month subscription dates (30 days)
    // const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);
    // Surgeon subscription dates: 6 calendar months
    const startDate = new Date();
    const endDate = addCalendarMonths(startDate, 6);

    // // Update user record: monthly subscription active for 1 month
    // Update user record: subscription active for 6 calendar months
    await sign_up.findByIdAndUpdate(profile_id, {
      // freetrail1month: true,
      // freetrail2month: true,
      freetrail1month: false,
      freetrail2month: false,
      isSubscribed: true,
      subscriptionStartDate: startDate,
      subscriptionEndDate: endDate,
    });

    return res.json({
      success: true,
      // message: "Payment verified and monthly subscription activated successfully",
      message: "Payment verified and 6-month subscription activated successfully",
      subscription: {
        isSubscribed: true,
        startDate,
        endDate,
      }
    });

  } catch (error) {
    console.error("Verify Error:", error);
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

    const secret = process.env.RAZORPAY_KEY_SECRET || razorpay.key_secret;
    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSign = crypto
      .createHmac("sha256", secret)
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

    const updatedTemp = await TempPayment.findOneAndUpdate(
      { orderId: razorpay_order_id },
      {
        paymentId: razorpay_payment_id,
        healthcare_id: healthcare_id,
        status: "paid"
      },
      { new: true }
    );

    const tempRecord = updatedTemp || await TempPayment.create({
      healthcare_id: healthcare_id,
      amount: amount || HOSPITAL_PLAN_AMOUNT,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: "paid"
    });

    await SuccessHealthcarePayment.create({
      healthcare_id: healthcare_id,
      amount: tempRecord.amount,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: "paid"
    });

    // 1 Month subscription dates (30 days)
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Update healthcare user record: monthly subscription active for 1 month
    await sign_up.findByIdAndUpdate(healthcare_id, {
      freetrail1month: false,
      freetrail2month: false,
      isSubscribed: true,
      subscriptionStartDate: startDate,
      subscriptionEndDate: endDate,
    });

    return res.json({
      success: true,
      message: "Healthcare payment verified and monthly subscription activated successfully",
      subscription: {
        isSubscribed: true,
        startDate,
        endDate,
      }
    });

  } catch (error) {
    console.error("Healthcare Verify Error:", error);
    return res.status(500).json({
      success: false,
      error: "Something went wrong"
    });
  }
};
