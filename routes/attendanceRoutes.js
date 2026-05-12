const express = require("express");

const router = express.Router();

const {
  markAttendance,
  getAllAttendance,
  getStudentAttendance,
  getEventAttendance,
  updateAttendance,
} = require("../controllers/attendanceController");

// MARK ATTENDANCE
router.post("/markattendance", markAttendance);

// GET ALL ATTENDANCE
router.get("/getattendance", getAllAttendance);

// GET STUDENT ATTENDANCE
router.get("/student/:userid", getStudentAttendance);

// GET EVENT ATTENDANCE
router.get("/event/:eventid", getEventAttendance);

// UPDATE ATTENDANCE
router.put("/updateattendance/:id", updateAttendance);

module.exports = router;