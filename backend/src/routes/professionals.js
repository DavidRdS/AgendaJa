const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/professionalController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.use(authenticate);

router.get('/', ctrl.list);
router.get('/services', ctrl.getServices);
router.post('/services',
  [
    body('name').notEmpty().withMessage('Nome do serviço obrigatório'),
    body('duration').isInt({ min: 5 }).withMessage('Duração em minutos'),
    body('price').isFloat({ min: 0 }).withMessage('Preço inválido'),
  ],
  validate,
  ctrl.createService
);

router.post('/',
  [
    body('name').trim().notEmpty().withMessage('Nome obrigatório'),
    body('specialty').trim().notEmpty().withMessage('Especialidade obrigatória'),
  ],
  validate,
  ctrl.create
);

router.put('/:id', ctrl.update);
router.post('/:id/availability', ctrl.addAvailability);
router.get('/:id/availability', ctrl.getAvailability);

module.exports = router;
