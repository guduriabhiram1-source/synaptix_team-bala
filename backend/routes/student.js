// backend/routes/student.js
const express = require('express');
const router = express.Router();
const {
  createProfile,
  getProfile,
  updateSkills,
  addProject,
  addExperience,
  addCertification
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('student'));

router.route('/profile')
  .get(getProfile)
  .post(createProfile);

router.put('/skills', updateSkills);
router.post('/projects', addProject);
router.post('/experience', addExperience);
router.post('/certifications', addCertification);

module.exports = router;
