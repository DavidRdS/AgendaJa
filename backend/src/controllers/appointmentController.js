const prisma = require('../config/database');

const include = {
  client: { select: { id: true, name: true, phone: true, email: true } },
  professional: { select: { id: true, name: true, specialty: true } },
  service: { select: { id: true, name: true, price: true, duration: true } },
  payment: true,
};

const list = async (req, res, next) => {
  try {
    const { status, professionalId, date, page = 1, limit = 50 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (professionalId) where.professionalId = professionalId;
    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      where.date = { gte: d, lt: next };
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include,
        orderBy: { date: 'asc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      prisma.appointment.count({ where }),
    ]);

    res.json({ appointments, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include,
    });
    if (!appointment) return res.status(404).json({ error: 'Agendamento não encontrado' });
    res.json(appointment);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { clientId, clientName, clientPhone, professionalId, serviceId, date, paymentMethod, notes, createdVia } = req.body;

    const service = await prisma.serviceType.findUnique({ where: { id: serviceId } });
    if (!service) return res.status(404).json({ error: 'Serviço não encontrado' });

    // Resolve o cliente: usa clientId direto, ou busca/cria pelo telefone
    let resolvedClientId = clientId;
    if (!resolvedClientId && clientPhone) {
      const phone = clientPhone.replace(/\s/g, '');
      let client = await prisma.client.findUnique({ where: { phone } });
      if (!client) {
        client = await prisma.client.create({
          data: { name: clientName || 'Cliente', phone },
        });
      } else if (clientName && client.name === 'Cliente') {
        client = await prisma.client.update({
          where: { id: client.id },
          data: { name: clientName },
        });
      }
      resolvedClientId = client.id;
    }

    if (!resolvedClientId) {
      return res.status(400).json({ error: 'Informe o cliente (id ou nome+telefone)' });
    }

    const lastAppt = await prisma.appointment.findFirst({ orderBy: { examNumber: 'desc' } });
    const nextExamNumber = (lastAppt?.examNumber || 0) + 1;

    const appointment = await prisma.appointment.create({
      data: {
        examNumber: nextExamNumber,
        clientId: resolvedClientId,
        professionalId,
        serviceId,
        date: new Date(date),
        notes,
        createdVia: createdVia || 'DASHBOARD',
        payment: {
          create: {
            amount: service.price,
            method: paymentMethod || 'PIX',
            status: 'PENDING',
          },
        },
      },
      include,
    });

    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { status, date, notes, paymentMethod, paymentStatus } = req.body;
    const data = {};
    if (status) data.status = status;
    if (date) data.date = new Date(date);
    if (notes !== undefined) data.notes = notes;

    if (paymentMethod || paymentStatus) {
      data.payment = {
        update: {
          ...(paymentMethod && { method: paymentMethod }),
          ...(paymentStatus && { status: paymentStatus }),
          ...(paymentStatus === 'PAID' && { paidAt: new Date() }),
        },
      };
    }

    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data,
      include,
    });

    res.json(appointment);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await prisma.payment.deleteMany({ where: { appointmentId: req.params.id } });
    await prisma.appointment.delete({ where: { id: req.params.id } });
    res.json({ message: 'Agendamento removido com sucesso' });
  } catch (err) {
    next(err);
  }
};

module.exports = { list, getOne, create, update, remove };
