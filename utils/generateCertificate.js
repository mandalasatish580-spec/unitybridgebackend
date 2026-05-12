const PDFDocument = require("pdfkit");

const fs = require("fs");

const path = require("path");

const generateCertificate = (
  user,
  event
) => {

  return new Promise((resolve, reject) => {

    // CREATE FILE NAME
    const fileName =
      `${user.name}-${event.eventname}.pdf`;

    // FILE PATH
    const filePath = path.join(
      __dirname,
      "../certificates",
      fileName
    );

    // CREATE PDF
    const doc = new PDFDocument();

    // WRITE STREAM
    const stream =
      fs.createWriteStream(filePath);

    doc.pipe(stream);

    // TITLE
    doc
      .fontSize(28)
      .text(
        "CERTIFICATE OF PARTICIPATION",
        {
          align: "center",
        }
      );

    doc.moveDown(2);

    // USER NAME
    doc
      .fontSize(22)
      .text(
        `Presented To: ${user.name}`,
        {
          align: "center",
        }
      );

    doc.moveDown();

    // EVENT DETAILS
    doc
      .fontSize(16)
      .text(
        `For Successfully Participating in`,
        {
          align: "center",
        }
      );

    doc.moveDown();

    doc
      .fontSize(20)
      .text(
        event.eventname,
        {
          align: "center",
        }
      );

    doc.moveDown();

    doc.text(
      `Venue: ${event.venue}`,
      {
        align: "center",
      }
    );

    doc.text(
      `Date: ${event.eventdate}`,
      {
        align: "center",
      }
    );

    doc.text(
      `Time: ${event.eventtime}`,
      {
        align: "center",
      }
    );

    doc.text(
      `Organizer: ${event.organizer}`,
      {
        align: "center",
      }
    );

    doc.moveDown(3);

    doc
      .fontSize(18)
      .text(
        "Congratulations 🎉",
        {
          align: "center",
        }
      );

    // FINISH PDF
    doc.end();

    stream.on("finish", () => {
      resolve(filePath);
    });

    stream.on("error", reject);

  });
};

module.exports =
  generateCertificate;