const FoodDonation = require('../models/FoodDonation');
const User = require('../models/User');
const { sendProximityAlert, sendClaimConfirmation } = require('../utils/smsService');

exports.createDonation = async (req, res) => {
  try {
    const newDonation = new FoodDonation(req.body);
    await newDonation.save();

    if (newDonation.location && newDonation.location.coordinates) {
       const nearbyNGOs = await User.find({ 
         role: 'Receiver', 
         location: { 
           $near: { 
             $geometry: newDonation.location, 
             $maxDistance: 10000 
           } 
         } 
       });
       
       console.log("Found", nearbyNGOs.length, "receivers within 10km");

       if (nearbyNGOs.length > 0) {
          console.log("Found", nearbyNGOs.length, "receivers within 10km. Sending alerts...");
          let smsSent = 0;

          for (const receiver of nearbyNGOs) {
              if (receiver.isVerified && receiver.phoneNumber) {
                  console.log("Attempting to send SMS to:", receiver.phoneNumber);
                  console.log("Receiver Object Data:", JSON.stringify(receiver));
                  try {
                     const wasSent = await sendProximityAlert(receiver.phoneNumber, newDonation.foodType, newDonation.quantity, newDonation.address, newDonation.location.coordinates);
                     if (wasSent) smsSent++;
                  } catch(error) {
                     console.error("SMS Error for", receiver.phoneNumber, ":", error.message);
                  }
              }
          }
          console.log(`Successfully queued/sent ${smsSent} proximity alert SMS texts out of ${nearbyNGOs.length} nearby verified receivers.`);
       }
    }

    res.status(201).json({ success: true, data: newDonation });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getNearbyDonations = async (req, res) => {
  try {
    const { lng, lat } = req.query;

    if (!lng || !lat) {
      return res.status(400).json({ success: false, error: 'Please provide both lng and lat query parameters.' });
    }

    const donations = await FoodDonation.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: 10000 // meters -> 10km max distance
        }
      },
      status: 'Available' // optional but good context, just fetch available
    });

    res.status(200).json({ success: true, count: donations.length, data: donations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.claimFood = async (req, res) => {
  try {
    const { id } = req.params;
    const { claimedQuantity, guestDetails } = req.body;
    let receiverId = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        const token = req.headers.authorization.split(' ')[1];
        const jwt = require('jsonwebtoken');
        try {
          const decoded = jwt.verify(token, 'secretkey');
          receiverId = decoded.id;
        } catch(e) { console.error("JWT Decode error tracking", e.message); }
    }

    const food = await FoodDonation.findById(id);

    if (!food) {
        return res.status(404).json({ success: false, error: "Food not found" });
    }

    if (food.status === 'Claimed' || food.status === 'Picked Up') {
        return res.status(400).json({ success: false, error: "This item has already been taken by someone else!" });
    }

    if (claimedQuantity && claimedQuantity > food.quantity) {
        return res.status(400).json({ success: false, error: "Not enough quantity available" });
    }

    if (claimedQuantity) {
        food.quantity -= claimedQuantity;
        if (food.quantity <= 0) {
            food.status = 'Claimed';
        }
    } else {
        food.status = 'Claimed';
    }

    if (receiverId) food.claimedBy = receiverId;
    if (guestDetails) food.guestDetails = guestDetails;
    await food.save();

    // Execute Non-Blocking Claim Success SMS Dispatch 
    try {
        let receiverPhone = null;

        if (receiverId) {
            const receiver = await User.findById(receiverId);
            if (receiver && receiver.phoneNumber) {
                receiverPhone = receiver.phoneNumber;
            }
        } else if (guestDetails && guestDetails.phoneNumber) {
            receiverPhone = guestDetails.phoneNumber;
        }

        if (receiverPhone) {
            const mapUrl = `https://www.google.com/maps/search/?api=1&query=${food.location.coordinates[1]},${food.location.coordinates[0]}`;
            await sendClaimConfirmation(receiverPhone, {
                quantity: claimedQuantity !== undefined ? claimedQuantity : food.quantity,
                foodName: food.foodType,
                mapUrl: mapUrl
            });
        }
    } catch(smsError) {
        console.error("SMS Claim Confirmation Error (Safe Fallback):", smsError.message);
    }

    res.status(200).json({ success: true, data: food, message: "Food successfully claimed!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
