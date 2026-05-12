const jwt = require("jsonwebtoken");

const authMiddleware = async (req, res, next) => {
  try {
    // GET TOKEN FROM HEADER
    const token = req.headers.authorization;

    // CHECK TOKEN EXISTS
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    // REMOVE BEARER FROM TOKEN
    const splitToken = token.split(" ")[1];

    // VERIFY TOKEN
    const decoded = jwt.verify(splitToken, process.env.JWT_SECRET);

    // STORE USER DATA
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid Token",
    });
  }
};

module.exports = authMiddleware;