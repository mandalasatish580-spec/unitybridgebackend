const cron = require("node-cron");

const Event =
require("../models/Event");

const generateCertificate =
require("../utils/generateCertificate");

const sendCertificate =
require("../utils/sendCertificate");


// RUN EVERY MINUTE
cron.schedule("* * * * *",
async () => {

  console.log(
    "Checking completed events..."
  );

  // GET EVENTS
  const events = await Event.find({
    certificatesCompleted: false,
  });

  const now = new Date();

  for (const event of events) {

    // CREATE EVENT DATE
    const eventDateTime =
    new Date(
      `${event.eventdate} ${event.eventtime}`
    );

    // EVENT COMPLETED
    if (now > eventDateTime) {

      // LOOP USERS
      for (const user of event.participants) {

        // CREATE PDF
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

        user.certificateSent = true;
      }

      event.certificatesCompleted = true;

      await event.save();

      console.log(
        `Certificates sent for ${event.eventname}`
      );
    }
  }
});