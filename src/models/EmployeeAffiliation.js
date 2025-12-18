const mongoose = require('mongoose');

const employeeAffiliationSchema = new mongoose.Schema({
  employeeEmail: String,
  employeeName: String,
  hrEmail: String,
  companyName: String,
  companyLogo: String,
  affiliationDate: Date,
  status: { type: String, enum: ['active', 'inactive'] }
});

module.exports = mongoose.model('EmployeeAffiliation', employeeAffiliationSchema);