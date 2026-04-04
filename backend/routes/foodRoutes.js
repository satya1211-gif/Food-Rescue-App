const express = require('express');
const router = express.Router();
const { createDonation, getNearbyDonations, claimFood } = require('../controllers/foodController');

router.post('/', createDonation);
router.get('/nearby', getNearbyDonations);
router.put('/:id/claim', claimFood);

module.exports = router;
