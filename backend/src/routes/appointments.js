const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/appointmentController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.use(authenticate);

router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);

router.post('/',
  [
    body('professionalId').notEmpty().withMessage('Profissional obrigatório'),
    body('serviceId').notEmpty().withMessage('Serviço obrigatório'),
    body('date').isISO8601().withMessage('Data inválida'),
  ],
  validate,
  ctrl.create
);

router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
