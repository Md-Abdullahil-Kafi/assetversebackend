// src/controllers/paymentController.js

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const User = require("../models/User");
const Package = require("../models/Package");
const Payment = require("../models/Payment");

const getPackages = async (req, res) => {
  try {
    const packages = await Package.find();
    res.json(packages);
  } catch (err) {
    console.error("Get packages error:", err);
    res.status(500).json({ message: "Failed to fetch packages" });
  }
};

const getPaymentHistory = async (req, res) => {
  try {
    const hrEmail = req.user.email;

    const payments = await Payment.find({ hrEmail })
      .sort({ paymentDate: -1 });

    res.json({ payments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



const createCheckoutSession = async (req, res) => {
  try {
    const { packageId } = req.body;

    if (!packageId) {
      return res.status(400).json({ message: "Package ID is required" });
    }

    const hr = await User.findOne({ email: req.user.email, role: "hr" });
    if (!hr) {
      return res
        .status(404)
        .json({ message: "HR not found – are you logged in as HR?" });
    }

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found in database" });
    }


    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${pkg.name} Plan`,
              description: `Up to ${pkg.employeeLimit} employees`,
            },
            unit_amount: pkg.price * 100,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-cancel`,
      metadata: {
        hrEmail: hr.email,
        packageName: pkg.name,
        employeeLimit: pkg.employeeLimit.toString(),
      },
    });


    res.json({ url: session.url });
  } catch (err) {
    console.error("Stripe Checkout Error:", err);
    res.status(500).json({
      message: "Failed to create checkout session",
      error: err.message,
    });
  }
};

const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    console.log("Webhook event received:", event.type);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { hrEmail, packageName, employeeLimit } = session.metadata;

    console.log("Payment success for:", hrEmail, "Package:", packageName, "Limit:", employeeLimit);

    try {
      // User update
      const updatedUser = await User.findOneAndUpdate(
        { email: hrEmail, role: "hr" },
        { $inc: { packageLimit: parseInt(employeeLimit) } },
        {
          subscription: packageName.toLowerCase(),
        },
        { new: true }
      );

      console.log("User updated:", updatedUser);

      // Payment record save
      await Payment.create({
        hrEmail,
        packageName,
        employeeLimit: parseInt(employeeLimit),
        amount: session.amount_total / 100,
        transactionId: session.id,
        paymentDate: new Date(),
        status: "completed",
      });

      console.log("Payment record saved");
    } catch (dbErr) {
      console.error("Database error after payment:", dbErr);
    }
  }

  res.json({ received: true });
};

module.exports = { 
  getPackages, 
  createCheckoutSession, 
  stripeWebhook, 
  getPaymentHistory 
};
