const prisma = require('../config/database');

const summary = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [totalRevenue, totalAppointments, paidCount, pendingCount, cancelledCount] =
      await Promise.all([
        prisma.payment.aggregate({
          where: { status: 'PAID', createdAt: { gte: startOfMonth, lte: endOfMonth } },
          _sum: { amount: true },
        }),
        prisma.appointment.count({
          where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
        }),
        prisma.payment.count({ where: { status: 'PAID', createdAt: { gte: startOfMonth, lte: endOfMonth } } }),
        prisma.payment.count({ where: { status: 'PENDING', createdAt: { gte: startOfMonth, lte: endOfMonth } } }),
        prisma.payment.count({ where: { status: 'CANCELLED', createdAt: { gte: startOfMonth, lte: endOfMonth } } }),
      ]);

    res.json({
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      revenue: totalRevenue._sum.amount || 0,
      appointments: totalAppointments,
      paid: paidCount,
      pending: pendingCount,
      cancelled: cancelledCount,
    });
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const { status, professionalId, month, year, page = 1, limit = 50 } = req.query;
    const where = {};

    if (status) where.payment = { status };
    if (professionalId) where.professionalId = professionalId;

    if (month && year) {
      const start = new Date(parseInt(year), parseInt(month) - 1, 1);
      const end = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      where.date = { gte: start, lte: end };
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          client: { select: { name: true, phone: true } },
          professional: { select: { name: true, specialty: true } },
          service: { select: { name: true, price: true } },
          payment: true,
        },
        orderBy: { examNumber: 'asc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      prisma.appointment.count({ where }),
    ]);

    res.json({ appointments, total });
  } catch (err) {
    next(err);
  }
};

const updatePayment = async (req, res, next) => {
  try {
    const { status, method } = req.body;
    const data = {};
    if (status) data.status = status;
    if (method) data.method = method;
    if (status === 'PAID') data.paidAt = new Date();

    const payment = await prisma.payment.update({
      where: { appointmentId: req.params.id },
      data,
    });

    res.json(payment);
  } catch (err) {
    next(err);
  }
};

const professionalGoals = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    const professionals = await prisma.professional.findMany({
      where: { active: true },
      include: {
        goals: { where: { month, year } },
        appointments: {
          where: { date: { gte: startOfMonth, lte: endOfMonth }, status: { not: 'CANCELLED' } },
          include: { payment: true },
        },
      },
    });

    const result = professionals.map((p) => {
      const earned = p.appointments.reduce(
        (sum, a) => sum + (a.payment?.status === 'PAID' ? a.payment.amount : 0),
        0
      );
      const goal = p.goals[0]?.goalAmount || 10000;
      return {
        id: p.id,
        name: p.name,
        specialty: p.specialty,
        goal,
        earned,
        percentage: Math.min(Math.round((earned / goal) * 100), 100),
      };
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { summary, list, updatePayment, professionalGoals };
