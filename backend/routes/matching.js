// backend/routes/matching.js
const express = require('express');
const router = express.Router();
const {
  getMatchedInternships,
  getMatchedStudents
} = require('../controllers/matchingController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/match-internships/:studentId', getMatchedInternships);
router.get('/match-students/:internshipId', getMatchedStudents);

module.exports = router;
