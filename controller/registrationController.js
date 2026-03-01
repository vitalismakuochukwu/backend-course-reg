const Registration = require('../models/Registration');
const User = require('../models/User');

exports.registerCourses = async (req, res) => {
  const { email, session, level, semester, courses } = req.body;

  if (!email || !session || !level || !semester || !courses || courses.length === 0) {
    return res.status(400).json({ message: 'Please provide all required fields and at least one course.' });
  }

  try {
    // Verify user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if already registered for this session, semester and level
    const existingRegistration = await Registration.findOne({
      email,
      session,
      semester,
      level
    });

    if (existingRegistration) {
      return res.status(400).json({ message: 'You have already registered for this session and semester.' });
    }

    const newRegistration = new Registration({
      email,
      session,
      level,
      semester,
      courses,
      status: 'Approved'
    });

    await newRegistration.save();
    
    res.status(201).json({ message: 'Registration successful', registration: newRegistration });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getRegistrations = async (req, res) => {
  const { email } = req.query;

  try {
    if (!email) {
       return res.status(400).json({ message: 'Email is required' });
    }
    const registrations = await Registration.find({ email }).sort({ date: -1 });
    res.json(registrations);
  } catch (error) {
    console.error('Get Registrations Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find().sort({ registrationDate: -1 });
    res.json(registrations);
  } catch (error) {
    console.error('Get All Registrations Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.dropCourse = async (req, res) => {
  const { registrationId, courseCode } = req.body;

  if (!registrationId || !courseCode) {
    return res.status(400).json({ message: 'Registration ID and Course Code are required.' });
  }

  try {
    const registration = await Registration.findById(registrationId);

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    const courseToDrop = registration.courses.find(c => c.code === courseCode);
    if (!courseToDrop) {
        return res.status(404).json({ message: 'Course not found in this registration.' });
    }
    
    if (courseToDrop.status === 'Compulsory') {
        return res.status(400).json({ message: 'Cannot drop a compulsory course.' });
    }

    await Registration.updateOne(
      { _id: registrationId },
      { $pull: { courses: { code: courseCode } } }
    );
    
    const updatedRegistration = await Registration.findById(registrationId);

    res.status(200).json({ message: 'Course dropped successfully.', registration: updatedRegistration });
  } catch (error) {
    console.error('Drop Course Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteRegistration = async (req, res) => {
  const { id } = req.params;

  try {
    const registration = await Registration.findByIdAndDelete(id);

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    res.json({ message: 'Registration deleted successfully' });
  } catch (error) {
    console.error('Delete Registration Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};