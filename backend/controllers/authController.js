const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { sendOTP } = require('../utils/smsService');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, address, location, phoneNumber } = req.body;
    const cleanEmail = email ? String(email).toLowerCase().trim() : undefined;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    let user = await User.findOne({ phoneNumber });

    if (user) {
       if (user.isVerified) {
         return res.status(400).json({ error: 'User with this phone number already exists and is verified' });
       }
       user.name = name;
       if (cleanEmail) user.email = cleanEmail;
       user.password = password;
       user.role = role;
       user.address = address || 'No address provided';
       if (location) user.location = location;
       
       user.otp = otp;
       await user.save();
       console.log("DATABASE_SYNC: Saved OTP", user.otp, "for", user.phoneNumber);
    } else {
       user = new User({ 
         name, 
         email: cleanEmail, 
         phoneNumber,
         password, 
         role, 
         address: address || 'No address provided',
         location,
         isVerified: false
       });
       user.otp = otp;
       await user.save();
       console.log("DATABASE_SYNC: Saved OTP", user.otp, "for", user.phoneNumber);
    }
    
    if (!otp) throw new Error("CRITICAL ERROR: Generated OTP string evaluates to undefined before dispatch!");
    if (!user.otp) throw new Error("CRITICAL ERROR: Internal Mongoose model OTP evaluates to undefined after Database Save!");

    // SEND SMS
    await sendOTP(user.phoneNumber, otp);
    res.status(200).json({ success: true, message: 'OTP sent via SMS' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;
    const user = await User.findOne({ phoneNumber });

    if (!user) {
      return res.status(404).json({ message: "User not found for this phone number" });
    }
    
    console.log("Comparing Input:", otp, "against Database:", user.otp);

    if (String(user.otp) === String(otp).trim()) {
       user.isVerified = true;
       user.otp = undefined; // Clear single-use OTP
       await user.save();

       const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, 'secretkey', { expiresIn: '7d' });
       
       return res.status(200).json({ success: true, name: user.name, token: token });
    } else {
       return res.status(400).json({ error: 'Invalid OTP' });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase().trim(), password });
    
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    if (!user.isVerified) return res.status(403).json({ error: 'Email has not been verified yet.' });
    
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, 'secretkey', { expiresIn: '7d' });
    res.status(200).json({ success: true, data: { token, name: user.name, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
