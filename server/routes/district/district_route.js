const express = require('express');
const district_controller = require('../../controllers/district_controller');
const upDistrictNames = require('../../config/upDistrictNames');

const router = express.Router();

router.get('/names', (req, res) => {
  res.json(upDistrictNames);
});

router.get('/:District', district_controller.taluka);
router.get('/:District/:Taluka', district_controller.village);

module.exports = router;