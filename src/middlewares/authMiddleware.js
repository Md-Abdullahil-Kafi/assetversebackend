const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};


const verifyHR = (req, res, next) => {
  if (req.user.role !== 'hr') {
    return res.status(403).json({ message: "Access denied. HR only." });
  }
  next();
};

module.exports = { verifyToken, verifyHR };