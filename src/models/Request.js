const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  assetId: mongoose.Schema.Types.ObjectId,
  assetName: String,
  assetType: String,
  assetImage: String,
  requesterName: String,
  requesterEmail: String,
  hrEmail: String,
  companyName: String,
  requestDate: Date,
  approvalDate: Date,
  requestStatus: { type: String, enum: ['pending', 'approved', 'rejected', 'returned'] },
  note: String,
  processedBy: String
});

module.exports = mongoose.model('Request', requestSchema);