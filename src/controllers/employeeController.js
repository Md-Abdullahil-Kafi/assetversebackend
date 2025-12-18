// src/controllers/employeeController.js

const EmployeeAffiliation = require('../models/EmployeeAffiliation');
const Asset = require('../models/Asset');
const AssignedAsset = require('../models/AssignedAsset');
const User = require('../models/User');

const getMyEmployees = async (req, res) => {
  try {
    const affiliations = await EmployeeAffiliation.find({ hrEmail: req.user.email, status: "active" });

    const employees = await Promise.all(
      affiliations.map(async (aff) => {
        const assetsCount = await AssignedAsset.countDocuments({
          employeeEmail: aff.employeeEmail,
          status: "assigned"
        });
        return {
          employeeEmail: aff.employeeEmail,
          employeeName: aff.employeeName,
          companyName: aff.companyName,
          companyLogo: aff.companyLogo,
          affiliationDate: aff.affiliationDate,
          assetsCount,
        };
      })
    );

    res.json({ employees });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const getEmployeeList = async (req, res) => {
  try {
    const hrEmail = req.user.email;

    const affiliations = await EmployeeAffiliation.find({ hrEmail });

    if (affiliations.length === 0) {
      return res.json({ employees: [] });
    }

    const employeeEmails = affiliations.map(aff => aff.employeeEmail);

    const employees = await User.find({ email: { $in: employeeEmails } })
      .select('name email profileImage dateOfBirth')
      .lean();

    res.json({ employees });
  } catch (err) {
    console.error("Get employee list error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


const removeEmployee = async (req, res) => {
  try {
    const { employeeEmail } = req.params;
    const hrEmail = req.user.email;

    // affiliation remove করা
    await EmployeeAffiliation.deleteOne({ employeeEmail, hrEmail });

    // assigned assets remove করা (status "returned" করা বা delete)
    await AssignedAsset.updateMany(
      { employeeEmail, hrEmail },
      { status: "returned", returnApprovedDate: new Date() }
    );

    // inventory-এ asset ফিরে যাবে (quantity +1)
    const returnedAssets = await AssignedAsset.find({ employeeEmail, hrEmail });
    for (const asset of returnedAssets) {
      await Asset.findByIdAndUpdate(asset.assetId, { $inc: { quantity: 1 } });
    }

    res.json({ message: "Employee removed successfully" });
  } catch (err) {
    console.error("Remove employee error:", err);
    res.status(500).json({ message: "Failed to remove employee" });
  }
};

const getMyTeam = async (req, res) => {
  try {
    const team = await User.find({ companyAffiliation: req.user.companyName });
    res.json({ team });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyAssets = async (req, res) => {
  try {
    const assets = await AssignedAsset.find({ employeeEmail: req.user.email, status: "assigned" });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAvailableAssets = async (req, res) => {
  try {
    const assets = await Asset.find({ availableQuantity: { $gt: 0 } });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMyEmployees, getAvailableAssets, getMyAssets, removeEmployee, getMyTeam, getEmployeeList };