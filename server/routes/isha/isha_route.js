const express = require('express');
const router = express.Router();
const isha_controller = require('../../controllers/isha_controller');

router.post('/chat', isha_controller.chat);

module.exports = router;
