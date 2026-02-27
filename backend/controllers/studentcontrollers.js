// backend/controllers/studentController.js
const Student = require('../models/Student');
const Internship = require('../models/Internship');
const matchingService = require('../services/matchingService');

exports.createProfile = async (req, res) => {
  try {
    const studentProfile = await Student.findOneAndUpdate(
      { userId: req.user.id },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!studentProfile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    res.json({
      success: true,
      data: studentProfile
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const studentProfile = await Student.findOne({ userId: req.user.id })
      .populate('userId', 'name email');

    if (!studentProfile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({
      success: true,
      data: studentProfile
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateSkills = async (req, res) => {
  try {
    const { skills } = req.body;

    const studentProfile = await Student.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { skills } },
      { new: true }
    );

    res.json({
      success: true,
      data: studentProfile.skills
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addProject = async (req, res) => {
  try {
    const studentProfile = await Student.findOneAndUpdate(
      { userId: req.user.id },
      { $push: { projects: req.body } },
      { new: true }
    );

    res.json({
      success: true,
      data: studentProfile.projects
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addExperience = async (req, res) => {
  try {
    const studentProfile = await Student.findOneAndUpdate(
      { userId: req.user.id },
      { $push: { experience: req.body } },
      { new: true }
    );

    res.json({
      success: true,
      data: studentProfile.experience
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addCertification = async (req, res) => {
  try {
    const studentProfile = await Student.findOneAndUpdate(
      { userId: req.user.id },
      { $push: { certifications: req.body } },
      { new: true }
    );

    res.json({
      success: true,
      data: studentProfile.certifications
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
