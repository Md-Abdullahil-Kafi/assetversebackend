const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid: { type: String, required: true, unique: true }, // এটা যোগ কর
  name: String,
  email: { type: String, unique: true },
  role: { type: String, enum: ['employee', 'hr'], required: true },
  profileImage: String,
  dateOfBirth: Date,
  // HR only fields
  companyName: String,
  companyLogo: String,
  packageLimit: Number,
  currentEmployees: Number,
  subscription: String,
  profileCompleted: { type: Boolean, default: false },
});

module.exports = mongoose.model('User', userSchema);