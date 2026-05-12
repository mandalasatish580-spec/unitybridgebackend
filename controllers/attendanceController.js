const Attendance = require("../models/Attendance");

const Registration = require("../models/Registration");

// MARK ATTENDANCE
const markAttendance = async (req, res) => {
  try {
    const { userid, eventid, monitorid, status, checkintime, remarks } =
      req.body;

    // CHECK USER REGISTERED FOR EVENT
    const registeredUser = await Registration.findOne({
      userid,
      eventid,
      registrationstatus: "Registered",
    });

    if (!registeredUser) {
      return res.status(400).json({
        success: false,
        message: "User not registered for this event",
      });
    }

    // CHECK ATTENDANCE ALREADY MARKED
    const alreadyMarked = await Attendance.findOne({
      userid,
      eventid,
    });

    if (alreadyMarked) {
      return res.status(400).json({
        success: false,
        message: "Attendance already marked",
      });
    }

    // CREATE ATTENDANCE
    const attendance = await Attendance.create({
      userid,
      eventid,
      monitorid,
      status,
      checkintime,
      remarks,
    });

    // UPDATE REGISTRATION ATTENDED STATUS
    registeredUser.attended = true;

    await registeredUser.save();

    res.status(201).json({
      success: true,
      message: "Attendance Marked Successfully ✅",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL ATTENDANCE
const getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("userid")
      .populate("eventid")
      .populate("monitorid");

    res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET STUDENT ATTENDANCE
const getStudentAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      userid: req.params.userid,
    })
      .populate("eventid")
      .populate("monitorid");

    res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET EVENT ATTENDANCE
const getEventAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      eventid: req.params.eventid,
    })
      .populate("userid")
      .populate("monitorid");

    res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE ATTENDANCE
const updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      },
    );

    res.status(200).json({
      success: true,
      message: "Attendance Updated Successfully ✅",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  markAttendance,
  getAllAttendance,
  getStudentAttendance,
  getEventAttendance,
  updateAttendance,
};