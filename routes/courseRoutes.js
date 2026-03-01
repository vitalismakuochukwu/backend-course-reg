const express = require('express');
const router = express.Router();
const courseController = require('../controller/courseController');

router.post('/add', courseController.createCourse);
router.get('/', courseController.getCourses);

module.exports = router;