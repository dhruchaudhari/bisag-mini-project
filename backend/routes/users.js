const express = require('express');
const router = express.Router();
const { upload, handleUploadError } = require('../middleware/upload');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// JWT Auth
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Register
router.post(
  '/register',
  upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'document', maxCount: 1 }
  ]),
  handleUploadError,
  async (req, res) => {
    try {
      const { fullName, dob, email, password, mobile } = req.body;

      // Check existing user
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Validations
      if (!/^[A-Za-z ]{3,}$/.test(fullName)) {
        return res.status(400).json({ message: 'Invalid full name' });
      }

      if (!/^\+\d{1,3}\d{10}$/.test(mobile)) {
        return res.status(400).json({ message: 'Invalid mobile number' });
      }

      if (!password || password.length < 4) {
        return res.status(400).json({ message: 'Password must be at least 4 characters' });
      }

      const dobDate = new Date(dob);
      if (isNaN(dobDate)) {
        return res.status(400).json({ message: 'Invalid DOB' });
      }

      const user = await User.create({
        fullName,
        dob: dobDate,
        email: email.toLowerCase(),
        password,
        mobile,
        profileImage: req.files?.profileImage?.[0]?.path || '',
        document: req.files?.document?.[0]?.path || ''
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        userId: user._id
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Registration failed' });
    }
  }
);

// Get
router.get('/all', async (req, res) => {
  try {
    const users = await User.find({}, '-password -__v')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

// Update
router.put(
  '/:id',
  upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'document', maxCount: 1 }
  ]),
  handleUploadError,
  async (req, res) => {
    try {
      const updateData = {
        fullName: req.body.fullName,
        dob: req.body.dob,
        email: req.body.email,
        mobile: req.body.mobile,
        updatedAt: Date.now()
      };

      if (req.files?.profileImage) {
        updateData.profileImage = req.files.profileImage[0].path;
      }

      if (req.files?.document) {
        updateData.document = req.files.document[0].path;
      }

      const updatedUser = await User.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        success: true,
        message: 'User updated successfully'
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'User update failed' });
    }
  }
);

// Delete
router.delete('/:id', async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'User deletion failed' });
  }
});

module.exports = router;
