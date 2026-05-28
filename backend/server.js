require('dotenv').config();
const app = require('./src/app');
const { logger } = require('./src/config/logger');
const { initWhatsApp } = require('./src/config/whatsappClient');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.info(`AgendaJá API rodando na porta ${PORT}`);
  logger.info(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Health check: http://localhost:${PORT}/api/health`);
  logger.info(`Status WhatsApp: http://localhost:${PORT}/api/whatsapp`);
});

initWhatsApp();

process.on('unhandledRejection', (err) => {
  logger.error('Erro não tratado (processo mantido): ' + (err?.stack || err?.message || err));
});

process.on('uncaughtException', (err) => {
  logger.error('Exceção não capturada (processo mantido): ' + (err?.stack || err?.message || err));
});
