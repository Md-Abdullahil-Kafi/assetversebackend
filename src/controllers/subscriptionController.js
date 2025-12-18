
const User = require('../models/User');

const upgradePackage = async (req, res) => {
  try {
    const { newLimit } = req.body;
    const userEmail = req.user.email;

    const user = await User.findOneAndUpdate(
      { email: userEmail },
      { packageLimit: newLimit, subscription: "premium" },
      { new: true }
    );

    res.json({ message: "Package upgraded", packageLimit: user.packageLimit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { upgradePackage };