const router = require('express').Router();
const { body } = require('express-validator');
const { login, register, me } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authRateLimit } = require('../middleware/security');
const { validate } = require('../middleware/validate');

router.post('/login',
  authRateLimit,
  [
    body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
    body('password').notEmpty().withMessage('Senha obrigatória'),
  ],
  validate,
  login
);

router.post('/register',
  authRateLimit,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Nome deve ter entre 2 e 100 caracteres'),
    body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
    body('password').isLength({ min: 8 }).withMessage('Senha deve ter no mínimo 8 caracteres'),
  ],
  validate,
  register
);

router.get('/me', authenticate, me);

module.exports = router;
