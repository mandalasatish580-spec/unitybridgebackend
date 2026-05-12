const Registration = require("../models/Registration");
const Event = require("../models/Event");
const User = require("../models/User");
const Attendance = require("../models/Attendance");

const QRCode = require("qrcode");
const nodemailer = require("nodemailer");


// ========================================
// EMAIL TRANSPORT
// ========================================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});



// ========================================
// REGISTER FOR EVENT
// ========================================
const registerForEvent = async (req, res) => {
  try {

    const { userid, eventid } = req.body;

    // FIND USER
    const user = await User.findById(userid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // FIND EVENT
    const event = await Event.findById(eventid);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // CHECK ALREADY REGISTERED
    const alreadyRegistered = await Registration.findOne({
      userid,
      eventid,
    });

    if (alreadyRegistered) {
      return res.status(400).json({
        success: false,
        message: "Already registered for this event",
      });
    }

    // ========================================
    // QR DATA
    // ========================================
    const qrData = {
      userid: user._id,
      username: user.fullname,
      useremail: user.email,

      eventid: event._id,
      eventname: event.eventname,

      description: event.description,
      venue: event.venue,

      eventdate: event.eventdate,
      eventtime: event.eventtime,
    };

    // CONVERT TO STRING
    const qrString = JSON.stringify(qrData);

    // GENERATE QR BUFFER
    const qrBuffer = await QRCode.toBuffer(qrString);

    // OPTIONAL BASE64 SAVE
    const qrBase64 = await QRCode.toDataURL(qrString);

    // SAVE REGISTRATION
    const registration = await Registration.create({
      userid,
      eventid,
      qrcode: qrBase64,
    });

    // ========================================
    // SEND EMAIL
    // ========================================
    await transporter.sendMail({
      from: process.env.EMAIL_USER,

      to: user.email,

      subject: "UnityBridge | Event Registration Successful",

      html: `
      <div style="
        background:#f4f4f4;
        padding:30px;
        font-family:Arial,sans-serif;
      ">

        <div style="
          max-width:700px;
          margin:auto;
          background:white;
          border-radius:15px;
          overflow:hidden;
          box-shadow:0px 0px 10px rgba(0,0,0,0.1);
        ">

          <!-- HEADER -->
          <div style="
            background:#2563eb;
            color:white;
            padding:25px;
            text-align:center;
          ">
            <h1>UnityBridge</h1>
            <p>Your Event Pass</p>
          </div>

          <!-- BODY -->
          <div style="padding:30px">

            <h2>
              Hello ${user.fullname} 👋
            </h2>

            <p>
              You have successfully registered for the event.
            </p>

            <hr/>

            <h2 style="color:#16a34a">
              🎫 Event Details
            </h2>

            <table style="
              width:100%;
              border-collapse:collapse;
              margin-top:20px;
            ">

              <tr>
                <td style="padding:10px">
                  <b>Event Name</b>
                </td>

                <td style="padding:10px">
                  ${event.eventname || "N/A"}
                </td>
              </tr>

              <tr>
                <td style="padding:10px">
                  <b>Description</b>
                </td>

                <td style="padding:10px">
                  ${event.description || "N/A"}
                </td>
              </tr>

              <tr>
                <td style="padding:10px">
                  <b>Venue</b>
                </td>

                <td style="padding:10px">
                  ${event.venue || "N/A"}
                </td>
              </tr>

              <tr>
                <td style="padding:10px">
                  <b>Date</b>
                </td>

                <td style="padding:10px">
                  ${event.eventdate || "N/A"}
                </td>
              </tr>

              <tr>
                <td style="padding:10px">
                  <b>Time</b>
                </td>

                <td style="padding:10px">
                  ${event.eventtime || "N/A"}
                </td>
              </tr>

            </table>

            <!-- QR -->
            <div style="
              text-align:center;
              margin-top:40px;
            ">

              <h2>Your Entry QR Code</h2>

              <img
                src="cid:qrcode"
                width="250"
                height="250"
                style="
                  border:5px solid #2563eb;
                  padding:10px;
                  border-radius:10px;
                "
              />

              <p style="margin-top:20px">
                Show this QR code at the entry gate.
              </p>

            </div>

            <!-- INSTRUCTIONS -->
            <div style="
              background:#eff6ff;
              padding:20px;
              border-radius:10px;
              margin-top:30px;
            ">

              <h3>Important Instructions</h3>

              <ul>
                <li>Please arrive 30 minutes early</li>
                <li>Carry valid ID proof</li>
                <li>QR code is mandatory for entry</li>
              </ul>

            </div>

            <!-- FOOTER -->
            <p style="
              margin-top:30px;
              text-align:center;
              color:gray;
            ">
              Thank you for choosing UnityBridge ❤️
            </p>

          </div>

        </div>

      </div>
      `,

      // ========================================
      // QR ATTACHMENT
      // ========================================
      attachments: [
        {
          filename: "qrcode.png",
          content: qrBuffer,
          cid: "qrcode",
        },
      ],
    });

    // RESPONSE
    res.status(201).json({
      success: true,
      message: "Event Registration Successful ✅",
      registration,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// ========================================
// MARK ATTENDANCE BY QR
// ========================================
const markAttendanceByQR = async (req, res) => {
  try {

    const { userid, eventid, monitorid } = req.body;

    // FIND REGISTRATION
    const registration = await Registration.findOne({
      userid,
      eventid,
    })
      .populate("userid")
      .populate("eventid");

    if (!registration) {
      return res.status(400).json({
        success: false,
        message: "Invalid QR Code",
      });
    }

    // ========================================
    // CHECKOUT
    // ========================================
    if (
      registration.checkintime &&
      !registration.checkouttime
    ) {

      registration.checkouttime =
        new Date().toLocaleTimeString();

      await registration.save();

      return res.status(200).json({
        success: true,
        message: "Checkout Successful ✅",

        data: {
          username: registration.userid.fullname,
          useremail: registration.userid.email,

          eventname: registration.eventid.eventname,
          venue: registration.eventid.venue,

          eventdate: registration.eventid.eventdate,
          eventtime: registration.eventid.eventtime,

          checkintime: registration.checkintime,
          checkouttime: registration.checkouttime,
        },
      });
    }

    // ========================================
    // CHECK-IN
    // ========================================
    registration.attended = true;

    registration.checkintime =
      new Date().toLocaleTimeString();

    await registration.save();

    // SAVE ATTENDANCE
    const attendance = await Attendance.create({
      userid,
      eventid,
      monitorid,

      status: "Present",

      checkintime: registration.checkintime,

      remarks: "QR Attendance",
    });

    res.status(200).json({
      success: true,
      message: "Check-In Successful ✅",

      data: {
        username: registration.userid.fullname,
        useremail: registration.userid.email,

        eventname: registration.eventid.eventname,

        description:
          registration.eventid.description,

        venue: registration.eventid.venue,

        eventdate: registration.eventid.eventdate,

        eventtime: registration.eventid.eventtime,

        checkintime: registration.checkintime,

        checkouttime: registration.checkouttime,
      },

      attendance,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// ========================================
// GET ALL REGISTRATIONS
// ========================================
const getAllRegistrations = async (req, res) => {
  try {

    const registrations = await Registration.find()
      .populate("userid")
      .populate("eventid");

    res.status(200).json({
      success: true,
      registrations,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// ========================================
// GET USER REGISTERED EVENTS
// ========================================
const getUserRegisteredEvents = async (req, res) => {
  try {

    const registrations = await Registration.find({
      userid: req.params.userid,
    }).populate("eventid");

    res.status(200).json({
      success: true,
      registrations,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// ========================================
// CANCEL REGISTRATION
// ========================================
const cancelRegistration = async (req, res) => {
  try {

    const registration =
      await Registration.findByIdAndUpdate(
        req.params.id,
        {
          registrationstatus: "Cancelled",
        },
        {
          new: true,
        }
      );

    res.status(200).json({
      success: true,
      message: "Registration Cancelled Successfully ✅",
      registration,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// ========================================
// EXPORTS
// ========================================
module.exports = {
  registerForEvent,
  markAttendanceByQR,
  getAllRegistrations,
  getUserRegisteredEvents,
  cancelRegistration,
};