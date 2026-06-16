const router = require('express').Router();
const { getGifts, createGift, updateGift, deleteGift } = require('../controllers/gift.controller');
const { protect } = require('../middleware/auth.middleware');
router.use(protect);
router.get('/',       getGifts);
router.post('/',      createGift);
router.patch('/:id',  updateGift);
router.delete('/:id', deleteGift);
module.exports = router;
