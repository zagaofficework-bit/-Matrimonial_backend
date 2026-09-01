const express = require('express');
const controller = require('../controllers/membership.controller');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth.middleware');
const { createOrderSchema, verifyPaymentSchema } = require('../validators/membership.validator');

const router = express.Router();

// Public/plan-listing doesn't strictly need auth, but status/order/verify do
router.get('/plans', controller.getPlans);
router.get('/status', protect, controller.getStatus);
router.post('/create-order', protect, validate(createOrderSchema), controller.createOrder);
router.post('/verify', protect, validate(verifyPaymentSchema), controller.verifyPayment);

module.exports = router;
