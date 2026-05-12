const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    eventid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    registrationstatus: {
      type: String,
      enum: ["Registered", "Cancelled"],
      default: "Registered",
    },

    attended: {
      type: Boolean,
      default: false,
    },

    qrcode: {
      type: String,
      default: "",
    },

    checkintime: {
      type: String,
      default: "",
    },

    checkouttime: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Registration", registrationSchema);