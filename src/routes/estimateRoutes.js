const express = require('express');
const { calculateEstimate, validateEstimateInput } = require('../services/mixCalculator');

const router = express.Router();

router.post('/', (req, res, next) => {
  try {
    const validation = validateEstimateInput(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the highlighted inputs.',
        errors: validation.errors
      });
    }

    const estimate = calculateEstimate(validation.data);

    return res.json({
      success: true,
      message: 'Estimate calculated successfully.',
      data: estimate
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;