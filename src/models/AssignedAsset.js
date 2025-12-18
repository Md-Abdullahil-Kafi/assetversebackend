const mongoose = require('mongoose');

const assignedAssetSchema = new mongoose.Schema({
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: "Asset", required: true },
  employeeEmail: { type: String, required: true },
  employeeName: { type: String, required: true },
  hrEmail: { type: String, required: true },
  assetImage: { type: String, required: true },
  companyName:{ type: String, required: true },
  companyLogo: { type: String, required: true },
  requestDate: { type: Date, default: Date.now },
  approvalDate: Date,
  returnRequestDate: Date,
  returnApprovedDate: Date,
  note: String,
  status: {
    type: String,
    enum: ["requested", "assigned", "return_requested", "returned"],
    default: "requested"
  },
  assetType: { type: String, enum: ["Returnable", "Non-Returnable"] },
});

module.exports = mongoose.model("AssignedAsset", assignedAssetSchema);