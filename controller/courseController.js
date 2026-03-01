const Course = require('../models/Course');

exports.createCourse = async (req, res) => {
  const { title, code, unit, department, semester, session, status, level, prerequisites } = req.body;

  if (!title || !code || !unit || !department || !semester || !session || !status || !level) {
    return res.status(400).json({ message: 'Please provide all fields including Session, Semester, Level, and Status' });
  }

  try {
    // Optional: Check if course already exists for this specific session and semester
    const existingCourse = await Course.findOne({ code, session, semester });
    if (existingCourse) {
      return res.status(400).json({ message: 'Course already exists for this session and semester' });
    }

    const newCourse = new Course({ title, code, unit, department: department.trim(), semester, session, status, level, prerequisites });
    await newCourse.save();
    
    res.status(201).json({ message: 'Course added successfully', course: newCourse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getCourses = async (req, res) => {
  const { session, semester, department, level } = req.query;
  
  const query = {};
  if (session) query.session = session;
  if (semester) query.semester = semester;
  if (department) query.department = { $regex: new RegExp(`^${department.trim()}$`, 'i') };
  if (level) query.level = level;

  try {
    const courses = await Course.find(query);
    // The frontend can check if courses.length === 0 to show an error message
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};