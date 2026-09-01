const express = require('express');
const controller = require('../controllers/savedProfile.controller');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth.middleware');
const { profileIdParamSchema } = require('../validators/savedProfile.validator');

const router = express.Router();

router.use(protect);

router.get('/', controller.listSavedProfiles);
router.get('/ids', controller.listSavedProfileIds);
router.post('/:profileId', validate(profileIdParamSchema, 'params'), controller.saveProfile);
router.delete('/:profileId', validate(profileIdParamSchema, 'params'), controller.unsaveProfile);

module.exports = router;
