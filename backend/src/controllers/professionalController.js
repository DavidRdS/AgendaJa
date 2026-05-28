const prisma = require('../config/database');

const list = async (req, res, next) => {
  try {
    const professionals = await prisma.professional.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    });
    res.json(professionals);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, specialty, phone, email } = req.body;
    const professional = await prisma.professional.create({
      data: { name, specialty, phone, email },
    });
    res.status(201).json(professional);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { name, specialty, phone, email, active } = req.body;
    const professional = await prisma.professional.update({
      where: { id: req.params.id },
      data: { name, specialty, phone, email, active },
    });
    res.json(professional);
  } catch (err) {
    next(err);
  }
};

const addAvailability = async (req, res, next) => {
  try {
    const { date, startTime, endTime } = req.body;
    const availability = await prisma.availability.create({
      data: {
        professionalId: req.params.id,
        date: new Date(date),
        startTime,
        endTime,
      },
    });
    res.status(201).json(availability);
  } catch (err) {
    next(err);
  }
};

const getAvailability = async (req, res, next) => {
  try {
    const { date } = req.query;
    const where = { professionalId: req.params.id, available: true };
    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      where.date = { gte: d, lt: next };
    }
    const slots = await prisma.availability.findMany({
      where,
      orderBy: { date: 'asc' },
    });
    res.json(slots);
  } catch (err) {
    next(err);
  }
};

const getServices = async (req, res, next) => {
  try {
    const services = await prisma.serviceType.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    });
    res.json(services);
  } catch (err) {
    next(err);
  }
};

const createService = async (req, res, next) => {
  try {
    const { name, duration, price, description } = req.body;
    const service = await prisma.serviceType.create({
      data: { name, duration: parseInt(duration), price: parseFloat(price), description },
    });
    res.status(201).json(service);
  } catch (err) {
    next(err);
  }
};

module.exports = { list, create, update, addAvailability, getAvailability, getServices, createService };
