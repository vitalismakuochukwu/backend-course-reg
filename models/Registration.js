const mongoose = require('mongoose');

const RegistrationSchema = new mongoose.Schema({
  email: { type: String, required: true },
  session: { type: String, required: true },
  level: { type: String, required: true },
  semester: { type: String, required: true },
  courses: { type: Array, required: true },
  date: { type: Date, default: Date.now },
  status: { type: String, default: 'Pending' },
});

module.exports = mongoose.model('Registration', RegistrationSchema);