require('dotenv').config();
const twilio = require('twilio');

exports.sendOTP = async (phoneNumber, otp) => {
    try {
        console.log("FULL SID LOADED:", process.env.TWILIO_ACCOUNT_SID);
        
        const sid = (process.env.TWILIO_ACCOUNT_SID || "").trim().replace(/['"]+/g, '');
        const token = (process.env.TWILIO_AUTH_TOKEN || "").trim().replace(/['"]+/g, '');
        const fromPhone = (process.env.TWILIO_PHONE_NUMBER || "").trim().replace(/['"]+/g, '');

        if (!sid || sid.length < 30) {
            throw new Error(`CRITICAL: TWILIO_ACCOUNT_SID is missing or too short in .env. Length: ${sid.length}`);
        }
        if (!token || token.length < 30) {
            throw new Error("CRITICAL: TWILIO_AUTH_TOKEN is missing or too short in .env");
        }
        if (!otp || typeof otp !== 'string') {
            throw new Error(`Invalid OTP passed to Twilio Service. Detected: ${typeof otp}`);
        }

        console.log("Twilio Handshake with SID:", sid.substring(0, 5) + "...");

        const client = twilio(sid, token);

        await client.messages.create({
            body: `Food Rescue: Your verification code is ${otp}. Please do not share it.`,
            from: fromPhone,
            to: phoneNumber
        });
        console.log(`OTP SMS sent successfully to ${phoneNumber}`);
        return true;
    } catch (err) {
        console.error(`Failed to send OTP SMS to ${phoneNumber}:`, err.message);
        console.error("Full Twilio Error Object:", err);
        throw err;
    }
};

exports.sendProximityAlert = async (phoneNumber, foodName, quantity, address, coordinates) => {
    try {
        console.log("FULL SID LOADED:", process.env.TWILIO_ACCOUNT_SID);
        
        const sid = (process.env.TWILIO_ACCOUNT_SID || "").trim().replace(/['"]+/g, '');
        const token = (process.env.TWILIO_AUTH_TOKEN || "").trim().replace(/['"]+/g, '');
        const fromPhone = (process.env.TWILIO_PHONE_NUMBER || "").trim().replace(/['"]+/g, '');

        if (!sid || sid.length < 30) {
            throw new Error(`CRITICAL: TWILIO_ACCOUNT_SID is missing or too short in .env. Length: ${sid.length}`);
        }
        if (!token || token.length < 30) {
            throw new Error("CRITICAL: TWILIO_AUTH_TOKEN is missing or too short in .env");
        }

        console.log("Twilio Handshake with SID:", sid.substring(0, 5) + "...");

        const client = twilio(sid, token);

        const [lng, lat] = coordinates;
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

        const qtyString = quantity === 1 ? '1 packet' : `${quantity} packets`;

        await client.messages.create({
            body: `🚨 Food Alert! ${qtyString} of ${foodName} is available at ${address}. Get directions here: ${mapUrl}`,
            from: fromPhone,
            to: phoneNumber
        });
        console.log(`Proximity SMS sent successfully to ${phoneNumber}`);
        return true;
    } catch (err) {
        console.error(`Failed to send Proximity SMS to ${phoneNumber}:`, err.message);
        console.error("Full Twilio Error Object:", err);
        throw err; 
    }
};

exports.sendClaimConfirmation = async (phoneNumber, details) => {
    try {
        const sid = (process.env.TWILIO_ACCOUNT_SID || "").trim().replace(/['"]+/g, '');
        const token = (process.env.TWILIO_AUTH_TOKEN || "").trim().replace(/['"]+/g, '');
        const fromPhone = (process.env.TWILIO_PHONE_NUMBER || "").trim().replace(/['"]+/g, '');

        if (!sid || sid.length < 30) {
            throw new Error(`CRITICAL: TWILIO_ACCOUNT_SID is missing or too short in .env.`);
        }
        if (!token || token.length < 30) {
            throw new Error("CRITICAL: TWILIO_AUTH_TOKEN is missing or too short in .env");
        }

        const client = twilio(sid, token);

        const qtyString = details.quantity === 1 ? '1 packet' : `${details.quantity} packets`;

        console.log("DEBUG: Claim SMS triggered for", phoneNumber);
        
        await client.messages.create({
            body: `✅ Success! You have claimed ${qtyString} of ${details.foodName}. 📍 Location: ${details.mapUrl}. Please pick it up soon!`,
            from: fromPhone,
            to: phoneNumber
        });
        console.log(`Claim Confirmation SMS sent successfully to ${phoneNumber}`);
        return true;
    } catch (err) {
        console.error(`Failed to send Claim Confirmation SMS to ${phoneNumber}:`, err.message);
        throw err; 
    }
};
