const User = require("../models/User");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const nodemailer = require("nodemailer");


// ================= NODEMAILER =================
const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


// ================= REGISTER USER =================
const registerUser = async (req, res) => {
  try {
    const {
      fullname,
      email,
      password,
      phone,
      gender,
      college,
      department,
      year,
    } = req.body;

    // CHECK USER EXISTS
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // PASSWORD VALIDATION
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    // HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    // CREATE USER
    const user = await User.create({
      fullname,
      email,
      password: hashedPassword,
      phone,
      gender,
      college,
      department,
      year,
    });

    // SEND MAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Registration Successful",
      html: `
        <h2>Hello ${fullname}</h2>
        <p>Your registration was successful ✅</p>
      `,
    });

    // REMOVE PASSWORD
    const userData = user.toObject();

    delete userData.password;

    res.status(201).json({
      success: true,
      message: "User Registered Successfully ✅",
      user: userData,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ================= LOGIN USER =================
const loginUser = async (req, res) => {
  try {

    const { email, password } = req.body;

    // CHECK USER
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // CHECK PASSWORD
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Password",
      });
    }

    // JWT TOKEN
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // SEND LOGIN MAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Login Successful",
      html: `
        <h2>Hello ${user.fullname}</h2>
        <p>Your login was successful ✅</p>
      `,
    });

    // REMOVE PASSWORD
    const userData = user.toObject();

    delete userData.password;

    res.status(200).json({
      success: true,
      message: "User Login Successful ✅",
      token,
      user: userData,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ================= FORGOT PASSWORD =================
const forgotPassword = async (req, res) => {
  try {

    const { email } = req.body;

    // CHECK USER
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // CREATE RESET TOKEN
    const resetToken = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      }
    );

    // SAVE TOKEN
    user.resetPasswordToken = resetToken;

    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    await user.save();

    // RESET URL
    const resetUrl = `http://localhost:5000/users/reset-password/${resetToken}`;

    // SEND MAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Request",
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
      message: "Password reset link sent to email ✅",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ================= RESET PASSWORD =================
const resetPassword = async (req, res) => {
  try {

    const { token } = req.params;

    const { password } = req.body;

    // VERIFY TOKEN
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // FIND USER
    const user = await User.findOne({
      _id: decoded.id,
      resetPasswordToken: token,
      resetPasswordExpire: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or Expired Token",
      });
    }

    // HASH NEW PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    // UPDATE PASSWORD
    user.password = hashedPassword;

    // CLEAR RESET FIELDS
    user.resetPasswordToken = undefined;

    user.resetPasswordExpire = undefined;

    await user.save();

    // SUCCESS MAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset Successful",
      html: `
        <h2>Hello ${user.fullname}</h2>

        <p>Your password has been reset successfully ✅</p>
      `,
    });

    res.status(200).json({
      success: true,
      message: "Password Reset Successful ✅",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
};