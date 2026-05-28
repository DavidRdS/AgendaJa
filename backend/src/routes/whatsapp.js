const router = require('express').Router();
const { status, qrPage } = require('../controllers/whatsappController');

router.get('/', status);
router.get('/qr', qrPage);

module.exports = router;
