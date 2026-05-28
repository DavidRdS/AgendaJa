const prisma = require('../config/database');

const stats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const [todayCount, monthCount, revenue, pendingPayments, newClients] = await Promise.all([
      prisma.appointment.count({
        where: { date: { gte: startOfToday, lt: endOfToday }, status: { not: 'CANCELLED' } },
      }),
      prisma.appointment.count({
        where: { createdAt: { gte: startOfMonth }, status: { not: 'CANCELLED' } },
      }),
      prisma.payment.aggregate({
        where: { status: 'PAID', createdAt: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      prisma.payment.count({ where: { status: 'PENDING' } }),
      prisma.client.count({ where: { createdAt: { gte: startOfMonth } } }),
    ]);

    res.json({
      today: todayCount,
      monthAppointments: monthCount,
      monthRevenue: revenue._sum.amount || 0,
      pendingPayments,
      newClients,
    });
  } catch (err) {
    next(err);
  }
};

const recentActivity = async (req, res, next) => {
  try {
    const appointments = await prisma.appointment.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { name: true } },
        service: { select: { name: true } },
        professional: { select: { name: true } },
      },
    });
    res.json(appointments);
  } catch (err) {
    next(err);
  }
};

module.exports = { stats, recentActivity };
