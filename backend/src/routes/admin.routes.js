const router = require('express').Router();
const { getStats, getUsers, banUser, updatePlan } = require('../controllers/admin.controller');
const { protect, requireAdmin } = require('../middleware/auth.middleware');
router.use(protect, requireAdmin);
router.get('/stats',            getStats);
router.get('/users',            getUsers);
router.patch('/users/:id/ban',  banUser);
router.patch('/users/:id/plan', updatePlan);
module.exports = router;
