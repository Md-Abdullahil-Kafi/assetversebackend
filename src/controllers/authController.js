const jwt = require('jsonwebtoken');
const admin = require('firebase-admin');
const User = require('../models/User');

const generateToken = (user) => {
  return jwt.sign(
    { email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const login = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: "idToken is required" });
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const firebaseUid = decodedToken.uid;
    const email = decodedToken.email;
    const name = decodedToken.name || email.split("@")[0];
    const profileImage = decodedToken.picture || "https://i.pravatar.cc/300";

    let user = await User.findOne({ firebaseUid });

    if (!user) {
      // নতুন user – DB-এ create করা (default employee)
      user = await User.create({
        firebaseUid,
        email,
        name,
        role: "employee",
        profileImage,
        profileCompleted: false,
      });
    } 

    res.json({
      role: user.role,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        dateOfBirth: user.dateOfBirth,
        packageLimit: user.packageLimit,
        currentEmployees: user.currentEmployees,
        subscription: user.subscription,
        companyName: user.companyName || null,
        companyLogo: user.companyLogo || null,
        profileCompleted: user.profileCompleted || null,
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(400).json({ message: err.message || "Invalid idToken" });
  }
};


const registerEmployee = async (req, res) => {
  try {
    const { idToken, name, email,profileImage, dateOfBirth } = req.body;
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const firebaseUid = decodedToken.uid;

    const user = await User.create({
      firebaseUid,
      name,
      email,
      role: "employee",
      profileImage: profileImage || "https://media.istockphoto.com/id/1337144146/vector/default-avatar-profile-icon-vector.jpg?s=612x612&w=0&k=20&c=BIbFwuv7FxTWvh5S3vB6bkT0Qv8Vn8N5Ffseq84ClGI=", 
      dateOfBirth,
    });

    res.status(201).json({ message: "Employee registered", role: "employee", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const registerHR = async (req, res) => {
  try {
    const { idToken, name, email, companyName, companyLogo, profileImage, dateOfBirth } = req.body;
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const firebaseUid = decodedToken.uid;

    const user = await User.create({
      firebaseUid,
      name,
      email,
      role: "hr",
      companyName,
      companyLogo,
      packageLimit: 5,
      currentEmployees: 0,
      subscription: "basic",
      profileImage: profileImage || "https://media.istockphoto.com/id/1337144146/vector/default-avatar-profile-icon-vector.jpg?s=612x612&w=0&k=20&c=BIbFwuv7FxTWvh5S3vB6bkT0Qv8Vn8N5Ffseq84ClGI=", 
      dateOfBirth,
    });

    res.status(201).json({ message: "HR registered", role: "hr", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMe = async (req, res) => {
  const user = await User.findOne({ email: req.user.email });
  res.json(user);
};

const logout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: "Logged out successfully" });
};

module.exports = { login, registerEmployee, registerHR, getMe, logout, generateToken };
