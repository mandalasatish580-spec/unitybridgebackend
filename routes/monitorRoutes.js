const express = require("express");

const router = express.Router();

const {
  registerMonitor,
  loginMonitor,
  forgotPasswordMonitor,
  resetPasswordMonitor,
} = require("../controllers/monitorController");


// REGISTER
router.post("/register", registerMonitor);


// LOGIN
router.post("/login", loginMonitor);


// FORGOT PASSWORD
router.post("/forgot-password", forgotPasswordMonitor);


// RESET PASSWORD
router.put("/reset-password/:token", resetPasswordMonitor);


module.exports = router;