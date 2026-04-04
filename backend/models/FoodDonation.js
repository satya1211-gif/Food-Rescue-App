const mongoose = require('mongoose');

const foodDonationSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  foodType: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    validate: {
      validator: Number.isInteger,
      message: '{VALUE} is not an integer value'
    }
  },
  unit: {
    type: String,
    default: 'packets'
  },
  expiryTime: {
    type: Date,
    required: true
  },
  contactPhone: {
    type: String,
    required: true
  },
  pickupType: {
    type: String,
    enum: ['current', 'manual'],
    default: 'current'
  },
  address: {
    type: String
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  status: {
    type: String,
    enum: ['Available', 'Claimed', 'Picked Up'],
    default: 'Available'
  },
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  guestDetails: {
    name: String,
    phoneNumber: String
  }
}, { timestamps: true });

foodDonationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('FoodDonation', foodDonationSchema);
