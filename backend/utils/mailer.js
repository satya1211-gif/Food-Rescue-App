const { google } = require('googleapis');
const nodemailer = require('nodemailer');

const OAuth2 = google.auth.OAuth2;

const createTransporter = async () => {
    const oauth2Client = new OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      "https://developers.google.com/oauthplayground"
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN
    });

    const accessToken = await new Promise((resolve, reject) => {
      oauth2Client.getAccessToken((err, token) => {
        if (err) {
          reject("Failed to create access token. " + err.message);
        }
        resolve(token);
      });
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: process.env.EMAIL_USER,
        accessToken,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN
      }
    });

    return transporter;
};

exports.createTransporter = createTransporter;

exports.sendProximityAlert = async (transporter, email, name, address) => {
    try {
      const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: '🚨 Food Alert: Donation available within 10km!',
          text: `Hello ${name}, fresh food was just posted at ${address || 'a nearby location'}. Log in to Food Rescue to claim it!`
      };
      await transporter.sendMail(mailOptions);
      return true;
    } catch(err) {
      throw err;
    }
};
