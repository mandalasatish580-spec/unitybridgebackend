const Event = require("../models/Event");


// ======================================================
// CREATE EVENT
// ======================================================
const createEvent = async (req, res) => {
  try {

    const {
      eventname,
      description,
      eventdate,
      eventtime,
      venue,
      organizer,
      maxParticipants,
    } = req.body;

    if (
      !eventname ||
      !description ||
      !eventdate ||
      !eventtime ||
      !venue
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const event = await Event.create({
      eventname,
      description,
      eventdate,
      eventtime,
      venue,
      organizer,
      maxParticipants,
    });

    return res.status(201).json({
      success: true,
      message: "Event Created Successfully ✅",
      event,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================================
// GET ALL EVENTS
// ======================================================
const getAllEvents = async (req, res) => {
  try {

    const events = await Event.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      totalEvents: events.length,
      events,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================================
// GET SINGLE EVENT
// ======================================================
const getSingleEvent = async (req, res) => {
  try {

    const event = await Event.findById(
      req.params.id
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================================
// UPDATE EVENT
// ======================================================
const updateEvent = async (req, res) => {
  try {

    const event =
      await Event.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Event Updated Successfully ✅",
      event,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================================
// DELETE EVENT
// ======================================================
const deleteEvent = async (req, res) => {
  try {

    const event = await Event.findById(
      req.params.id
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event Not Found",
      });
    }

    await event.deleteOne();

    return res.status(200).json({
      success: true,
      message:
        "Event Deleted Successfully ✅",
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================================
// REGISTER USER TO EVENT
// ======================================================
const registerForEvent = async (
  req,
  res
) => {
  try {

    const {
      name,
      email,
      eventId,
    } = req.body;

    if (
      !name ||
      !email ||
      !eventId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, Email and EventId required",
      });
    }

    const event = await Event.findById(
      eventId
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event Not Found",
      });
    }

    // CHECK FULL
    if (
      event.registeredParticipants >=
      event.maxParticipants
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Event Registration Full ❌",
      });
    }

    // CHECK DUPLICATE
    const alreadyExists =
      event.participants.find(
        (user) =>
          user.email === email
      );

    if (alreadyExists) {
      return res.status(400).json({
        success: false,
        message:
          "User already registered",
      });
    }

    // PUSH USER
    event.participants.push({
      name,
      email,
    });

    event.registeredParticipants += 1;

    await event.save();

    return res.status(200).json({
      success: true,
      message:
        "Registered Successfully ✅",
      event,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
};