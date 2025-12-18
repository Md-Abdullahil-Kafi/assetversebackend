const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  productName: String,
  productImage: String,
  productType: { type: String, enum: ['Returnable', 'Non-returnable'] },
  productQuantity: Number,
  availableQuantity: Number,
  dateAdded: Date,
  hrEmail: String,
  companyName: String
});

module.exports = mongoose.model('Asset', assetSchema);