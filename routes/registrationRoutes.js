const express = require("express");

const router = express.Router();

const {
  registerForEvent,
  markAttendanceByQR,
  getAllRegistrations,
  getUserRegisteredEvents,
  cancelRegistration,
} = require("../controllers/registrationController");

// REGISTER EVENT
router.post("/registerevent", registerForEvent);

// MARK ATTENDANCE USING QR
router.post("/scanqr", markAttendanceByQR);

// GET ALL
router.get("/getregistrations", getAllRegistrations);

// USER EVENTS
router.get("/getuserregistrations/:userid", getUserRegisteredEvents);

// CANCEL
router.put("/cancelregistration/:id", cancelRegistration);

module.exports = router;