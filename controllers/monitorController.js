const Monitor = require("../models/Monitor");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const nodemailer = require("nodemailer");


// EMAIL TRANSPORTER
const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


// ================= REGISTER MONITOR =================
const registerMonitor = async (req, res) => {
  try {

    const { name, email, password, department } = req.body;

    // CHECK EMAIL
    const monitorExists = await Monitor.findOne({ email });

    if (monitorExists) {
      return res.status(400).json({
        success: false,
        message: "Monitor already exists",
      });
    }

    // HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    // CREATE MONITOR
    const monitor = await Monitor.create({
      name,
      email,
      password: hashedPassword,
      department,
    });

    // SEND EMAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Monitor Registration Successful",
      html: `
        <h2>Hello ${name},</h2>

        <p>Your monitor account has been created successfully ✅</p>

        <p><b>Department:</b> ${department}</p>
      `,
    });

    // REMOVE PASSWORD
    const monitorData = monitor.toObject();

    delete monitorData.password;

    res.status(201).json({
      success: true,
      message: "Monitor Registered Successfully ✅",
      monitor: monitorData,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ================= LOGIN MONITOR =================
const loginMonitor = async (req, res) => {
  try {

    const { email, password } = req.body;

    // CHECK MONITOR
    const monitor = await Monitor.findOne({ email });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    // CHECK PASSWORD
    const isMatch = await bcrypt.compare(password, monitor.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Password",
      });
    }

    // GENERATE TOKEN
    const token = jwt.sign(
      {
        id: monitor._id,
        role: monitor.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // SEND EMAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Monitor Login Successful",
      html: `
        <h2>Hello ${monitor.name},</h2>

        <p>Your monitor account login was successful ✅</p>
      `,
    });

    // REMOVE PASSWORD
    const monitorData = monitor.toObject();

    delete monitorData.password;

    res.status(200).json({
      success: true,
      message: "Monitor Login Successful ✅",
      token,
      monitor: monitorData,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ================= FORGOT PASSWORD =================
const forgotPasswordMonitor = async (req, res) => {
  try {

    const { email } = req.body;

    // CHECK MONITOR
    const monitor = await Monitor.findOne({ email });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    // CREATE RESET TOKEN
    const resetToken = jwt.sign(
      {
        id: monitor._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      }
    );

    // SAVE TOKEN
    monitor.resetPasswordToken = resetToken;

    monitor.resetPasswordExpire =
      Date.now() + 15 * 60 * 1000;

    await monitor.save();

    // RESET URL
    const resetUrl =
      `http://localhost:5000/monitor/reset-password/${resetToken}`;

    // SEND EMAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Monitor Password Reset Request",
      html: `
        <h2>Password Reset</h2>

        <p>Click below link to reset your password:</p>

        <a href="${resetUrl}">
          Reset Password
        </a>

        <p>This link expires in 15 minutes.</p>
      `,
    });

    res.status(200).json({
      success: true,
      message: "Password reset link sent to monitor email ✅",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ================= RESET PASSWORD =================
const resetPasswordMonitor = async (req, res) => {
  try {

    const { token } = req.params;

    const { password } = req.body;

    // VERIFY TOKEN
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // FIND MONITOR
    const monitor = await Monitor.findOne({
      _id: decoded.id,

      resetPasswordToken: token,

      resetPasswordExpire: {
        $gt: Date.now(),
      },
    });

    if (!monitor) {
      return res.status(400).json({
        success: false,
        message: "Invalid or Expired Token",
      });
    }

    // HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    // UPDATE PASSWORD
    monitor.password = hashedPassword;

    // CLEAR RESET FIELDS
    monitor.resetPasswordToken = undefined;

    monitor.resetPasswordExpire = undefined;

    await monitor.save();

    // SUCCESS EMAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: monitor.email,
      subject: "Monitor Password Reset Successful",
      html: `
        <h2>Hello ${monitor.name}</h2>

        <p>Your password has been reset successfully ✅</p>
      `,
    });

    res.status(200).json({
      success: true,
      message: "Monitor Password Reset Successful ✅",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  registerMonitor,
  loginMonitor,
  forgotPasswordMonitor,
  resetPasswordMonitor,
};