const express = require('express');
const controller = require('../controllers/report.controller');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth.middleware');
const { createReportSchema, reportedUserParamSchema } = require('../validators/report.validator');

const router = express.Router();

router.get('/', protect, controller.getMyReports);
router.post(
  '/:userId',
  protect,
  validate(reportedUserParamSchema, 'params'),
  validate(createReportSchema, 'body'),
  controller.createReport
);

module.exports = router;