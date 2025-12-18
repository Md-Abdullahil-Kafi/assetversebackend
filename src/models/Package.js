const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  employeeLimit: { type: Number, required: true },
  price: { type: Number, required: true }, // monthly price in USD
  features: [String]
});

module.exports = mongoose.model('Package', packageSchema);