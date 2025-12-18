const User = require('../models/User');

const EmployeeAffiliation = require('../models/EmployeeAffiliation');

const getAffiliations = async (req, res) => {
  try {
    const affiliations = await EmployeeAffiliation.find({ employeeEmail: req.user.email })
      .populate('hrEmail', 'companyName companyLogo');

    const formatted = affiliations.map(aff => ({
      companyName: aff.hrEmail.companyName,
      companyLogo: aff.hrEmail.companyLogo,
      role: "Employee",
    }));

    res.json({ affiliations: formatted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const updateData = req.body;

    if (updateData.profileImage) {
      updateData.profileCompleted = true;
    }

    const updatedUser = await User.findOneAndUpdate(
      { email: req.user.email },
      updateData,
      { new: true }
    );

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


module.exports = { updateProfile , getAffiliations };