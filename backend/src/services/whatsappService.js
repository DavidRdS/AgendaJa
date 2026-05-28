const prisma = require('../config/database');

const STATES = {
  INITIAL: 'INITIAL',
  MENU: 'MENU',
  SELECT_SERVICE: 'SELECT_SERVICE',
  SELECT_PROFESSIONAL: 'SELECT_PROFESSIONAL',
  SELECT_DATE: 'SELECT_DATE',
  SELECT_TIME: 'SELECT_TIME',
  SELECT_PAYMENT: 'SELECT_PAYMENT',
  CONFIRM: 'CONFIRM',
  DONE: 'DONE',
};

const PAYMENT_METHODS = {
  '1': 'PIX',
  '2': 'CREDIT_CARD',
  '3': 'DEBIT_CARD',
  '4': 'CASH',
};

async function getOrCreateSession(phone) {
  let session = await prisma.whatsAppSession.findUnique({ where: { phone } });
  if (!session) {
    session = await prisma.whatsAppSession.create({
      data: { phone, state: STATES.INITIAL, data: '{}' },
    });
  }
  return session;
}

async function updateSession(phone, state, data = {}) {
  return prisma.whatsAppSession.update({
    where: { phone },
    data: { state, data: JSON.stringify(data) },
  });
}

async function getOrCreateClient(phone, name) {
  let client = await prisma.client.findUnique({ where: { phone } });
  if (!client) {
    client = await prisma.client.create({
      data: { phone, name: name || 'Cliente WhatsApp', whatsappId: phone },
    });
  }
  return client;
}

async function processMessage(phone, message, senderName) {
  const session = await getOrCreateSession(phone);
  const sessionData = JSON.parse(session.data || '{}');
  const msg = message.trim().toLowerCase();

  // Qualquer mensagem com "cancelar" ou "0" reinicia
  if (msg === 'cancelar' || msg === '0' || msg === 'menu' || msg === 'início') {
    await updateSession(phone, STATES.INITIAL, {});
    return buildMenu(senderName);
  }

  switch (session.state) {
    case STATES.INITIAL:
    case STATES.MENU:
      return handleMenu(phone, msg, senderName);

    case STATES.SELECT_SERVICE:
      return handleServiceSelection(phone, msg, sessionData);

    case STATES.SELECT_PROFESSIONAL:
      return handleProfessionalSelection(phone, msg, sessionData);

    case STATES.SELECT_DATE:
      return handleDateSelection(phone, msg, sessionData);

    case STATES.SELECT_TIME:
      return handleTimeSelection(phone, msg, sessionData);

    case STATES.SELECT_PAYMENT:
      return handlePaymentSelection(phone, msg, sessionData);

    case STATES.CONFIRM:
      return handleConfirmation(phone, msg, sessionData, senderName);

    default:
      await updateSession(phone, STATES.INITIAL, {});
      return buildMenu(senderName);
  }
}

function buildMenu(name) {
  return `Olá${name ? ', ' + name.split(' ')[0] : ''}! 👋 Bem-vindo(a) à *AgendaJá*!

Como posso ajudar você hoje?

*1️⃣* - Agendar consulta
*2️⃣* - Ver meus agendamentos
*3️⃣* - Cancelar agendamento
*4️⃣* - Falar com atendente

Digite o *número* da opção desejada ou *CANCELAR* para reiniciar.`;
}

async function handleMenu(phone, msg, senderName) {
  if (msg === '1') {
    const services = await prisma.serviceType.findMany({ where: { active: true } });
    if (!services.length) {
      return 'Desculpe, não há serviços disponíveis no momento. Entre em contato pelo telefone.';
    }

    const list = services.map((s, i) =>
      `*${i + 1}️⃣* ${s.name} - R$ ${s.price.toFixed(2).replace('.', ',')} (${s.duration}min)`
    ).join('\n');

    await updateSession(phone, STATES.SELECT_SERVICE, { services: services.map((s) => s.id) });

    return `Ótimo! Qual tipo de atendimento você precisa?\n\n${list}\n\nDigite o *número* da opção.`;
  }

  if (msg === '2') {
    const client = await prisma.client.findUnique({
      where: { phone },
      include: {
        appointments: {
          where: { status: { in: ['SCHEDULED', 'CONFIRMED'] } },
          include: {
            service: { select: { name: true } },
            professional: { select: { name: true } },
          },
          orderBy: { date: 'asc' },
          take: 5,
        },
      },
    });

    if (!client || !client.appointments.length) {
      return 'Você não possui agendamentos ativos. \n\nDigite *1* para agendar uma consulta.';
    }

    const list = client.appointments.map((a) => {
      const dt = new Date(a.date);
      return `📅 ${dt.toLocaleDateString('pt-BR')} às ${dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} - ${a.service.name} com ${a.professional.name}`;
    }).join('\n');

    return `Seus agendamentos:\n\n${list}\n\nDigite *1* para novo agendamento ou *3* para cancelar.`;
  }

  if (msg === '3') {
    return `Para cancelar um agendamento, entre em contato pelo nosso telefone ou fale com um atendente digitando *4*.`;
  }

  if (msg === '4') {
    return `Um atendente entrará em contato em breve! \n\nNosso horário de atendimento: *Seg-Sex das 8h às 18h* e *Sáb das 8h às 12h*.`;
  }

  await updateSession(phone, STATES.MENU, {});
  return `Opção inválida. \n\n${buildMenu(senderName)}`;
}

async function handleServiceSelection(phone, msg, sessionData) {
  const idx = parseInt(msg) - 1;
  if (isNaN(idx) || idx < 0 || idx >= sessionData.services.length) {
    return 'Opção inválida. Por favor, digite o *número* correspondente ao serviço desejado.';
  }

  const serviceId = sessionData.services[idx];
  const professionals = await prisma.professional.findMany({ where: { active: true } });

  if (!professionals.length) {
    return 'Não há profissionais disponíveis no momento. Entre em contato conosco.';
  }

  const list = professionals.map((p, i) =>
    `*${i + 1}️⃣* ${p.name} - ${p.specialty}`
  ).join('\n');

  await updateSession(phone, STATES.SELECT_PROFESSIONAL, {
    ...sessionData,
    serviceId,
    professionals: professionals.map((p) => p.id),
  });

  return `Com qual profissional você prefere?\n\n${list}\n\nDigite o *número* da opção.`;
}

async function handleProfessionalSelection(phone, msg, sessionData) {
  const idx = parseInt(msg) - 1;
  if (isNaN(idx) || idx < 0 || idx >= sessionData.professionals.length) {
    return 'Opção inválida. Por favor, escolha um número da lista.';
  }

  const professionalId = sessionData.professionals[idx];

  await updateSession(phone, STATES.SELECT_DATE, { ...sessionData, professionalId });

  return `Qual data você prefere? \n\nPor favor, digite a data no formato *DD/MM/AAAA*.\n\nExemplo: *${new Date().toLocaleDateString('pt-BR')}*`;
}

async function handleDateSelection(phone, msg, sessionData) {
  const parts = msg.replace(/[^0-9/]/g, '').split('/');
  if (parts.length !== 3) {
    return 'Data inválida. Use o formato *DD/MM/AAAA*. \n\nExemplo: 25/12/2025';
  }

  const [day, month, year] = parts.map(Number);
  const date = new Date(year, month - 1, day);

  if (isNaN(date.getTime()) || date < new Date()) {
    return 'Por favor, insira uma data válida e futura. Formato: *DD/MM/AAAA*';
  }

  const slots = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  const existing = await prisma.appointment.findMany({
    where: {
      professionalId: sessionData.professionalId,
      date: {
        gte: new Date(year, month - 1, day, 0, 0, 0),
        lt: new Date(year, month - 1, day + 1, 0, 0, 0),
      },
      status: { not: 'CANCELLED' },
    },
    select: { date: true },
  });

  const takenSlots = existing.map((a) =>
    new Date(a.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  );

  const available = slots.filter((s) => !takenSlots.includes(s));

  if (!available.length) {
    return `Não há horários disponíveis em *${date.toLocaleDateString('pt-BR')}*.\n\nTente outra data:`;
  }

  const list = available.map((s, i) => `*${i + 1}️⃣* ${s}`).join('\n');
  await updateSession(phone, STATES.SELECT_TIME, {
    ...sessionData,
    date: date.toISOString(),
    availableSlots: available,
  });

  return `Horários disponíveis em *${date.toLocaleDateString('pt-BR')}*:\n\n${list}\n\nDigite o *número* do horário.`;
}

async function handleTimeSelection(phone, msg, sessionData) {
  const idx = parseInt(msg) - 1;
  if (isNaN(idx) || idx < 0 || idx >= sessionData.availableSlots.length) {
    return 'Horário inválido. Digite o *número* correspondente ao horário.';
  }

  const timeStr = sessionData.availableSlots[idx];
  const [h, m] = timeStr.split(':').map(Number);
  const dateWithTime = new Date(sessionData.date);
  dateWithTime.setHours(h, m, 0, 0);

  await updateSession(phone, STATES.SELECT_PAYMENT, {
    ...sessionData,
    dateWithTime: dateWithTime.toISOString(),
    timeStr,
  });

  return `Qual forma de pagamento você prefere?\n\n*1️⃣* PIX\n*2️⃣* Cartão de Crédito\n*3️⃣* Cartão de Débito\n*4️⃣* Dinheiro\n\nDigite o *número* da opção.`;
}

async function handlePaymentSelection(phone, msg, sessionData) {
  const method = PAYMENT_METHODS[msg];
  if (!method) {
    return 'Opção inválida. Escolha uma forma de pagamento entre 1 e 4.';
  }

  const [service, professional] = await Promise.all([
    prisma.serviceType.findUnique({ where: { id: sessionData.serviceId } }),
    prisma.professional.findUnique({ where: { id: sessionData.professionalId } }),
  ]);

  const dt = new Date(sessionData.dateWithTime);
  const dateStr = dt.toLocaleDateString('pt-BR');
  const methodNames = { PIX: 'PIX', CREDIT_CARD: 'Cartão de Crédito', DEBIT_CARD: 'Cartão de Débito', CASH: 'Dinheiro' };

  await updateSession(phone, STATES.CONFIRM, { ...sessionData, paymentMethod: method });

  return `*Resumo do Agendamento* 📋\n\n` +
    `📌 Serviço: *${service.name}*\n` +
    `👨‍⚕️ Profissional: *${professional.name}*\n` +
    `📅 Data: *${dateStr}* às *${sessionData.timeStr}*\n` +
    `💰 Valor: *R$ ${service.price.toFixed(2).replace('.', ',')}*\n` +
    `💳 Pagamento: *${methodNames[method]}*\n\n` +
    `Confirmar agendamento?\n*1* - Sim, confirmar ✅\n*2* - Não, cancelar ❌`;
}

async function handleConfirmation(phone, msg, sessionData, senderName) {
  if (msg === '1' || msg === 'sim' || msg === 's') {
    const client = await getOrCreateClient(phone, senderName);

    const [service, lastAppt] = await Promise.all([
      prisma.serviceType.findUnique({ where: { id: sessionData.serviceId } }),
      prisma.appointment.findFirst({ orderBy: { examNumber: 'desc' } }),
    ]);
    const nextExamNumber = (lastAppt?.examNumber || 0) + 1;

    const appointment = await prisma.appointment.create({
      data: {
        examNumber: nextExamNumber,
        clientId: client.id,
        professionalId: sessionData.professionalId,
        serviceId: sessionData.serviceId,
        date: new Date(sessionData.dateWithTime),
        createdVia: 'WHATSAPP',
        payment: {
          create: {
            amount: service.price,
            method: sessionData.paymentMethod,
            status: 'PENDING',
          },
        },
      },
      include: {
        service: true,
        professional: true,
      },
    });

    await updateSession(phone, STATES.INITIAL, {});

    const dt = new Date(appointment.date);
    return `*Agendamento Confirmado!* 🎉\n\n` +
      `✅ ${appointment.service.name} com ${appointment.professional.name}\n` +
      `📅 ${dt.toLocaleDateString('pt-BR')} às ${dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}\n` +
      `🔢 Nº ${String(appointment.examNumber).padStart(4, '0')}\n\n` +
      `Aguardamos você! Em caso de dúvidas, envie *MENU* para voltar ao início.`;
  }

  if (msg === '2' || msg === 'não' || msg === 'nao' || msg === 'n') {
    await updateSession(phone, STATES.INITIAL, {});
    return `Agendamento cancelado. \n\nDigite *MENU* para voltar ao início ou *1* para agendar novamente.`;
  }

  return 'Por favor, digite *1* para confirmar ou *2* para cancelar.';
}

module.exports = { processMessage };
