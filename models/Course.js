const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
  },
  unit: {
    type: Number,
    required: true,
  },
  department: {
    type: String,
    required: true,
  },
  semester: {
    type: String,
    required: true,
    enum: ['Harmattan', 'Rain'], // You can add more if needed
  },
  session: {
    type: String,
    required: true, // e.g., "2025/2026"
  },
  status: {
    type: String,
    required: true,
    enum: ['Compulsory', 'Elective']
  },
  level: {
    type: String,
    required: true, // e.g., "100L", "200L"
  },
  prerequisites: {
    type: String,
    default: ''
  }
});

// We don't make 'code' unique globally because the same course code 
// might be offered in different sessions.

module.exports = mongoose.model('Course', courseSchema);