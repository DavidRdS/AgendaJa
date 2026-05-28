const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { processMessage } = require('../services/whatsappService');
const { logger } = require('./logger');

let client = null;
let clientState = 'INITIALIZING';
let currentQR = null;
let retryCount = 0;
const MAX_RETRIES = 5;

function createClient() {
  return new Client({
    authStrategy: new LocalAuth({ dataPath: './whatsapp-session' }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    },
  });
}

function initWhatsApp() {
  client = createClient();
  clientState = 'INITIALIZING';
  currentQR = null;

  client.on('qr', (qr) => {
    clientState = 'QR_READY';
    currentQR = qr;
    retryCount = 0;
    logger.info('======================================================');
    logger.info('QR Code disponível em: http://localhost:3000/api/whatsapp/qr');
    logger.info('======================================================');
    qrcode.generate(qr, { small: true });
  });

  client.on('loading_screen', (percent) => {
    clientState = 'LOADING';
    logger.info(`Carregando WhatsApp: ${percent}%`);
  });

  client.on('authenticated', () => {
    clientState = 'AUTHENTICATED';
    currentQR = null;
    logger.info('WhatsApp autenticado com sucesso!');
  });

  client.on('auth_failure', (msg) => {
    clientState = 'AUTH_FAILED';
    logger.error('Falha na autenticação WhatsApp:', msg);
    scheduleRetry();
  });

  client.on('ready', () => {
    clientState = 'READY';
    currentQR = null;
    retryCount = 0;
    logger.info('======================================================');
    logger.info('WhatsApp conectado e pronto para receber agendamentos!');
    logger.info('======================================================');
  });

  client.on('disconnected', (reason) => {
    clientState = 'DISCONNECTED';
    logger.warn('WhatsApp desconectado. Motivo:', reason);
    scheduleRetry();
  });

  client.on('message', async (msg) => {
    if (msg.isGroupMsg || msg.from === 'status@broadcast') return;
    const phone = msg.from.replace('@c.us', '');
    const body = (msg.body || '').trim();
    if (!body) return;
    logger.info(`[WhatsApp] ${phone}: "${body}"`);
    try {
      const contact = await msg.getContact();
      const name = contact.pushname || contact.name || '';
      const reply = await processMessage(phone, body, name);
      await client.sendMessage(msg.from, reply);
    } catch (err) {
      logger.error('Erro ao processar mensagem:', err);
      try {
        await client.sendMessage(msg.from, 'Desculpe, ocorreu um erro interno. Por favor, tente novamente em instantes.');
      } catch (_) {}
    }
  });

  logger.info('Inicializando cliente WhatsApp...');
  client.initialize().catch((err) => {
    logger.error('Erro na inicialização do WhatsApp: ' + (err?.stack || err?.message || err));
    clientState = 'ERROR';
    scheduleRetry();
  });

  return client;
}

function scheduleRetry() {
  if (retryCount >= MAX_RETRIES) {
    logger.error(`WhatsApp falhou após ${MAX_RETRIES} tentativas. Reinicie o servidor.`);
    return;
  }
  retryCount++;
  const delay = retryCount * 10000;
  logger.info(`Tentativa ${retryCount}/${MAX_RETRIES} de reconexão do WhatsApp em ${delay / 1000}s...`);
  setTimeout(() => {
    if (client) {
      client.destroy().catch(() => {});
    }
    initWhatsApp();
  }, delay);
}

function getClient() {
  return client;
}

function getClientState() {
  return clientState;
}

function getCurrentQR() {
  return currentQR;
}

module.exports = { initWhatsApp, getClient, getClientState, getCurrentQR };
