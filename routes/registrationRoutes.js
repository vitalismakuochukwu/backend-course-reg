const express = require('express');
const router = express.Router();
const registrationController = require('../controller/registrationController');

router.post('/register-courses', registrationController.registerCourses);
router.get('/registrations', registrationController.getRegistrations);
router.get('/all-registrations', registrationController.getAllRegistrations);
router.post('/drop-course', registrationController.dropCourse);
router.delete('/registrations/:id', registrationController.deleteRegistration);

module.exports = router;