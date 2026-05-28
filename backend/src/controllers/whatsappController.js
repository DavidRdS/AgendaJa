const QRCode = require('qrcode');
const { getClientState, getCurrentQR } = require('../config/whatsappClient');

const status = (req, res) => {
  const state = getClientState();
  const connected = state === 'READY';
  res.json({
    status: connected ? 'conectado' : 'desconectado',
    state,
    number: '+55 11 99427-9745',
    service: 'AgendaJá Bot WhatsApp',
  });
};

const qrPage = async (req, res) => {
  const state = getClientState();
  const qr = getCurrentQR();

  if (state === 'READY') {
    return res.send(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta http-equiv="refresh" content="5">
<title>WhatsApp – AgendaJá</title>
<style>body{font-family:sans-serif;text-align:center;padding:60px;background:#f0f2f5}
h2{color:#25d366;font-size:2rem}p{color:#555;font-size:1.1rem}</style></head>
<body><h2>✅ WhatsApp Conectado!</h2>
<p>O bot está ativo e pronto para receber agendamentos.</p>
<p style="color:#aaa;font-size:.9rem">Esta página atualiza automaticamente.</p>
</body></html>`);
  }

  if (!qr) {
    return res.send(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta http-equiv="refresh" content="3">
<title>WhatsApp – AgendaJá</title>
<style>body{font-family:sans-serif;text-align:center;padding:60px;background:#f0f2f5}
h2{color:#128c7e}p{color:#555}.spin{display:inline-block;width:40px;height:40px;
border:4px solid #ccc;border-top-color:#128c7e;border-radius:50%;animation:s 1s linear infinite}
@keyframes s{to{transform:rotate(360deg)}}</style></head>
<body><h2>⏳ Aguardando QR Code...</h2>
<div class="spin"></div>
<p>Estado: <b>${state}</b></p>
<p style="color:#aaa;font-size:.9rem">Esta página atualiza a cada 3 segundos.</p>
</body></html>`);
  }

  try {
    const qrImage = await QRCode.toDataURL(qr, { width: 300, margin: 2 });
    res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="25">
  <title>Escanear QR Code – AgendaJá</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: sans-serif; background: #f0f2f5; display: flex;
           justify-content: center; align-items: center; min-height: 100vh; }
    .card { background: white; border-radius: 16px; padding: 40px 48px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.12); text-align: center; max-width: 420px; }
    h2 { color: #128c7e; font-size: 1.5rem; margin-bottom: 8px; }
    .sub { color: #666; font-size: .95rem; margin-bottom: 24px; line-height: 1.5; }
    img { border: 6px solid #f0f2f5; border-radius: 12px; display: block; margin: 0 auto 20px; }
    .steps { text-align: left; background: #f9f9f9; border-radius: 10px;
             padding: 16px 20px; font-size: .88rem; color: #444; line-height: 2; }
    .timer { margin-top: 16px; font-size: .8rem; color: #aaa; }
  </style>
</head>
<body>
  <div class="card">
    <h2>📱 Conectar WhatsApp</h2>
    <p class="sub">Escaneie o código abaixo para ativar o bot de agendamentos</p>
    <img src="${qrImage}" width="260" height="260" alt="QR Code WhatsApp">
    <div class="steps">
      <b>Como escanear:</b><br>
      1. Abra o WhatsApp no celular<br>
      2. Toque em <b>⋮ → Aparelhos conectados</b><br>
      3. Toque em <b>Conectar aparelho</b><br>
      4. Aponte a câmera para o código acima
    </div>
    <p class="timer">O código expira em ~25s — a página atualiza automaticamente.</p>
  </div>
</body>
</html>`);
  } catch (err) {
    res.status(500).send('Erro ao gerar QR Code: ' + err.message);
  }
};

module.exports = { status, qrPage };
