const router = require('express').Router();
const { getFamily, inviteMember, updateRole, removeMember } = require('../controllers/family.controller');
const { protect, requirePremium } = require('../middleware/auth.middleware');
router.use(protect, requirePremium);
router.get('/',        getFamily);
router.post('/invite', inviteMember);
router.patch('/:id',   updateRole);
router.delete('/:id',  removeMember);
module.exports = router;
