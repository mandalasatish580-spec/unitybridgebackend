const express = require("express");

const router = express.Router();

const Event =
  require("../models/Event");

const generateCertificate =
  require("../utils/generateCertificate");

const sendCertificate =
  require("../utils/sendCertificate");

const {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
} = require("../controllers/eventController");


// ======================================================
// CREATE EVENT
// ======================================================
router.post(
  "/createevent",
  createEvent
);


// ======================================================
// GET ALL EVENTS
// ======================================================
router.get(
  "/getevents",
  getAllEvents
);


// ======================================================
// GET SINGLE EVENT
// ======================================================
router.get(
  "/getevent/:id",
  getSingleEvent
);


// ======================================================
// UPDATE EVENT
// ======================================================
router.put(
  "/updateevent/:id",
  updateEvent
);


// ======================================================
// DELETE EVENT
// ======================================================
router.delete(
  "/deleteevent/:id",
  deleteEvent
);


// ======================================================
// REGISTER FOR EVENT
// ======================================================
router.post(
  "/registerevent",
  registerForEvent
);


// ======================================================
// SEND CERTIFICATE MAIL
// ======================================================
router.get(
  "/sendcertificate/:id",

  async (req, res) => {

    try {

      // FIND EVENT
      const event =
        await Event.findById(
          req.params.id
        );

      // EVENT NOT FOUND
      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event Not Found",
        });
      }

      // NO PARTICIPANTS
      if (
        !event.participants ||
        event.participants.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "No participants registered",
        });
      }

      // LOOP ALL USERS
      for (const user of event.participants) {

        // GENERATE PDF
        const filePath =
          await generateCertificate(
            user,
            event
          );

        // SEND EMAIL
        await sendCertificate(
          user,
          filePath
        );
      }

      return res.status(200).json({
        success: true,
        message:
          "Certificates Sent Successfully ✅",
      });

    } catch (error) {

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);


module.exports = router;