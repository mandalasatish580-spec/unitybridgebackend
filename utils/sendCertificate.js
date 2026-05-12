const transporter =
require("../config/mail");

const sendCertificate =
async (user, filePath) => {

  await transporter.sendMail({

    from: process.env.EMAIL_USER,

    to: user.email,

    subject:
    "Event Participation Certificate",

    html: `
      <h2>Hello ${user.name}</h2>

      <p>
        Congratulations for participating
        in the event.
      </p>

      <p>
        Your certificate is attached below.
      </p>
    `,

    attachments: [
      {
        filename: "certificate.pdf",
        path: filePath,
      },
    ],
  });
};

module.exports =
sendCertificate;