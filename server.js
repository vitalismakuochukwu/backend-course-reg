const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const registrationRoutes = require('./routes/registrationRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/course_reg_db')
  .then(async () => {
    console.log('MongoDB Connected');
    try {
      // Fix for E11000 duplicate key error on regNumber_1
      // This index seems to be from an old schema version and conflicts with new data using regNo
      await mongoose.connection.db.collection('users').dropIndex('regNumber_1');
      console.log('Successfully dropped conflicting index: regNumber_1');
    } catch (error) {
      // Index might not exist, which is fine
    }
    try {
      // Fix for E11000 duplicate key error on code_1 in courses collection
      await mongoose.connection.db.collection('courses').dropIndex('code_1');
      console.log('Successfully dropped conflicting index: code_1');
    } catch (error) {
      // Index might not exist, which is fine
    }
  })
  .catch(err => console.log(err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api', registrationRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});