const router = require('express').Router();
const ctrl = require('../controllers/financialController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/summary', ctrl.summary);
router.get('/', ctrl.list);
router.get('/goals', ctrl.professionalGoals);
router.patch('/:id/payment', ctrl.updatePayment);

module.exports = router;
