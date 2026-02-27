// backend/controllers/matchingController.js
const Student = require('../models/Student');
const Internship = require('../models/Internship');
const matchingService = require('../services/matchingService');

exports.getMatchedInternships = async (req, res) => {
  try {
    const studentId = req.params.studentId || req.user.id;
    
    const student = await Student.findOne({ userId: studentId });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const internships = await Internship.find({ status: 'active' })
      .populate('recruiterId', 'company');

    const matches = internships.map(internship => {
      const scores = matchingService.calculateMatchScore(student, internship);
      const explanation = matchingService.generateExplanation(student, internship, scores);

      return {
        internship: {
          id: internship._id,
          title: internship.title,
          company: internship.company,
          location: internship.location,
          type: internship.type,
          duration: internship.duration,
          isRemote: internship.isRemote,
          stipend: internship.stipend
        },
        matchScore: scores.totalScore,
        scoreBreakdown: scores.breakdown,
        explanation: explanation
      };
    });

    // Sort by match score
    matches.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      success: true,
      matches: matches
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMatchedStudents = async (req, res) => {
  try {
    const { internshipId } = req.params;

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    const students = await Student.find({}).populate('userId', 'name email');

    const matches = students.map(student => {
      const scores = matchingService.calculateMatchScore(student, internship);
      const explanation = matchingService.generateExplanation(student, internship, scores);

      return {
        student: {
          id: student._id,
          name: student.userId?.name || 'Unknown',
          email: student.userId?.email || 'N/A',
          skills: student.skills.map(s => ({ name: s.name, proficiency: s.proficiency })),
          projectCount: student.projects.length,
          experienceCount: student.experience.length,
          certificationCount: student.certifications.length
        },
        matchScore: scores.totalScore,
        scoreBreakdown: scores.breakdown,
        explanation: explanation
      };
    });

    // Sort by match score
    matches.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      success: true,
      matches: matches
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
