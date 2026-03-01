const User = require('../models/User');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
  return jwt.sign({ id }, 'your_jwt_secret', { expiresIn: '30d' });
};

exports.register = async (req, res) => {
  const { fullName, regNo, department, email, password } = req.body;
  console.log('--- New Student Registration Request ---');
  console.log('Received data:', req.body);

  if (!fullName || !regNo || !department || !email || !password) {
    return res.status(400).json({ message: 'Validation Error: Please ensure all fields are filled out correctly.' });
  }

  try {
    const existingUser = await User.findOne({ $or: [{ email }, { regNo }] });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({ fullName, regNo, department, email, password: hashedPassword });
    await newUser.save();
    
    console.log('User Registered:', newUser);

    res.status(201).json({
      message: 'Registration successful',
      user: {
        _id: newUser._id,
        fullName: newUser.fullName,
        regNo: newUser.regNo,
        department: newUser.department,
        email: newUser.email,
        token: generateToken(newUser._id),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error. Check backend console for details.' });
  }
};

exports.adminRegister = async (req, res) => {
  const { fullName, email, password } = req.body;
  console.log('Admin Register Request:', req.body);

  if (!email || !password || !fullName) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newAdmin = new Admin({ fullName, email, password: hashedPassword });
    await newAdmin.save();
    
    res.status(201).json({
      message: 'Admin registration successful',
      admin: {
        _id: newAdmin._id,
        fullName: newAdmin.fullName,
        email: newAdmin.email,
        token: generateToken(newAdmin._id),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;
  console.log('Admin Login Request:', email);

  try {
    // Find admin by email
    const admin = await Admin.findOne({ email });

    // If admin exists, compare passwords
    if (admin && (await bcrypt.compare(password, admin.password))) {
      // Passwords match
    } else {
      // Admin not found or password doesn't match
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      message: 'Admin Login successful',
      admin: {
        _id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        token: generateToken(admin._id),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User with this email does not exist' });
    }

    // Generate a reset token valid for 15 minutes
    const resetToken = jwt.sign({ id: user._id }, 'your_jwt_secret', { expiresIn: '15m' });

    const resetLink = `http://localhost:5173/reset-password/${resetToken}`;
    const loginLink = `http://localhost:5173/login`;

    res.json({
      message: 'Password reset link generated',
      resetLink,
      loginLink,
      token: resetToken
    });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.resetPassword = async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  try {
    // Verify the token
    const decoded = jwt.verify(token, 'your_jwt_secret');

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ 
      message: 'Password has been reset successfully. You can now login.',
      loginLink: 'http://localhost:5173/login'
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({ message: 'Reset token has expired. Please request a new one.' });
    }
    res.status(400).json({ message: 'Invalid reset token' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email });

    // If user exists, compare passwords
    if (user && (await bcrypt.compare(password, user.password))) {
      // Passwords match
    } else {
      // User not found or password doesn't match
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    console.log('User Logged In:', user);
    res.json({
      message: 'Login successful',
      user: {
        _id: user._id,
        fullName: user.fullName,
        regNo: user.regNo,
        department: user.department,
        email: user.email,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};