const mongoose = require("mongoose");

const participantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  email: {
    type: String,
    required: true,
  },

  certificateSent: {
    type: Boolean,
    default: false,
  },
});

const eventSchema = new mongoose.Schema(
  {
    eventname: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    venue: {
      type: String,
      required: true,
      trim: true,
    },

    eventdate: {
      type: String,
      required: true,
    },

    eventtime: {
      type: String,
      required: true,
    },

    organizer: {
      type: String,
      default: "UnityBridge",
    },

    maxParticipants: {
      type: Number,
      default: 25,
    },

    registeredParticipants: {
      type: Number,
      default: 0,
    },

    participants: [participantSchema],

    certificatesCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Event",
  eventSchema
);