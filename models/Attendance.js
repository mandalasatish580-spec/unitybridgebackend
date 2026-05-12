const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    eventid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
    },

    monitorid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
    },

    status: {
      type: String,
      default: "Present",
    },

    checkintime: {
      type: String,
      default: "",
    },

    checkouttime: {
      type: String,
      default: "",
    },

    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Attendance",
  attendanceSchema
);