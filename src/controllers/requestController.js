const Request = require('../models/Request');
const Asset = require('../models/Asset');
const AssignedAsset = require('../models/AssignedAsset');
const EmployeeAffiliation = require('../models/EmployeeAffiliation');
const User = require('../models/User');

// POST /api/requests → Employee creates request
const createRequest = async (req, res) => {
  const { assetId, note } = req.body;
  const asset = await Asset.findById(assetId);

  if (!asset || asset.availableQuantity <= 0)
    return res.status(400).json({ message: "Asset not available" });

  const request = new Request({
    assetId,
    assetName: asset.productName,
    assetType: asset.productType,
    requesterName: req.user.name,
    requesterEmail: req.user.email,
    hrEmail: asset.hrEmail,
    companyName: asset.companyName,
    requestDate: new Date(),
    requestStatus: 'pending',
    note
  });

  await request.save();
  res.status(201).json(request);
};

// GET /api/requests → HR sees all his requests
const getRequests = async (req, res) => {
  const requests = await Request.find({ hrEmail: req.user.email })
    .sort({ requestDate: -1 });
  res.json(requests);
};

// POST /api/requests/:id/approve
const approveRequest = async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request || request.hrEmail !== req.user.email)
    return res.status(404).json({ message: "Request not found" });

  const hr = await User.findOne({ email: req.user.email });
  if (hr.currentEmployees >= hr.packageLimit)
    return res.status(400).json({ message: "Package limit reached. Upgrade required." });

  // Auto-affiliation if first time
  const existingAff = await EmployeeAffiliation.findOne({
    employeeEmail: request.requesterEmail,
    hrEmail: req.user.email
  });

  if (!existingAff) {
    await EmployeeAffiliation.create({
      employeeEmail: request.requesterEmail,
      employeeName: request.requesterName,
      hrEmail: req.user.email,
      companyName: req.user.companyName,
      companyLogo: req.user.companyLogo,
      affiliationDate: new Date(),
      status: 'active'
    });
    hr.currentEmployees += 1;
    await hr.save();
  }

  // Deduct quantity
  const asset = await Asset.findById(request.assetId);
  asset.availableQuantity -= 1;
  await asset.save();

  // Create assigned asset
  await AssignedAsset.create({
    assetId: asset._id,
    assetName: asset.productName,
    assetImage: asset.productImage,
    assetType: asset.productType,
    employeeEmail: request.requesterEmail,
    employeeName: request.requesterName,
    hrEmail: req.user.email,
    companyName: req.user.companyName,
    assignmentDate: new Date(),
    status: 'assigned'
  });

  request.requestStatus = 'approved';
  request.approvalDate = new Date();
  request.processedBy = req.user.email;
  await request.save();

  res.json({ message: "Request approved & asset assigned" });
};

// Reject
const rejectRequest = async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request || request.hrEmail !== req.user.email)
    return res.status(404).json({ message: "Not found" });

  request.requestStatus = 'rejected';
  request.processedBy = req.user.email;
  await request.save();

  res.json({ message: "Request rejected" });
};

module.exports = { createRequest, getRequests, approveRequest, rejectRequest };