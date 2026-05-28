const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Admin
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@agendaja.com' },
    update: {},
    create: { name: 'Administrador', email: 'admin@agendaja.com', password: adminPassword, role: 'ADMIN' },
  });
  console.log(`✅ Admin criado: ${admin.email}`);

  // Profissionais
  const professionals = await Promise.all([
    prisma.professional.upsert({
      where: { id: 'prof-joao' },
      update: {},
      create: { id: 'prof-joao', name: 'Dr. João Silva', specialty: 'Clínico Geral', email: 'joao@agendaja.com' },
    }),
    prisma.professional.upsert({
      where: { id: 'prof-clara' },
      update: {},
      create: { id: 'prof-clara', name: 'Drª. Clara Santos', specialty: 'Cardiologista', email: 'clara@agendaja.com' },
    }),
    prisma.professional.upsert({
      where: { id: 'prof-paulo' },
      update: {},
      create: { id: 'prof-paulo', name: 'Dr. Paulo Mota', specialty: 'Ortopedista', email: 'paulo@agendaja.com' },
    }),
  ]);
  console.log(`✅ ${professionals.length} profissionais criados`);

  // Serviços
  const services = await Promise.all([
    prisma.serviceType.upsert({
      where: { id: 'svc-consulta' },
      update: {},
      create: { id: 'svc-consulta', name: 'Consulta', duration: 30, price: 150.00, description: 'Consulta médica padrão' },
    }),
    prisma.serviceType.upsert({
      where: { id: 'svc-retorno' },
      update: {},
      create: { id: 'svc-retorno', name: 'Retorno', duration: 20, price: 80.00, description: 'Consulta de retorno' },
    }),
    prisma.serviceType.upsert({
      where: { id: 'svc-exame' },
      update: {},
      create: { id: 'svc-exame', name: 'Exame', duration: 45, price: 220.00, description: 'Exame diagnóstico' },
    }),
    prisma.serviceType.upsert({
      where: { id: 'svc-emergencia' },
      update: {},
      create: { id: 'svc-emergencia', name: 'Atendimento Urgente', duration: 60, price: 300.00, description: 'Atendimento de urgência' },
    }),
  ]);
  console.log(`✅ ${services.length} serviços criados`);

  // Clientes de exemplo
  const clients = await Promise.all([
    prisma.client.upsert({
      where: { phone: '+5511999990001' },
      update: {},
      create: { name: 'Maria Oliveira', phone: '+5511999990001', email: 'maria@email.com' },
    }),
    prisma.client.upsert({
      where: { phone: '+5511999990002' },
      update: {},
      create: { name: 'Lucas Ferreira', phone: '+5511999990002', email: 'lucas@email.com' },
    }),
    prisma.client.upsert({
      where: { phone: '+5511999990003' },
      update: {},
      create: { name: 'Ana Costa', phone: '+5511999990003', email: 'ana@email.com' },
    }),
  ]);
  console.log(`✅ ${clients.length} clientes criados`);

  // Agendamentos de exemplo
  const now = new Date();
  const appt1 = await prisma.appointment.create({
    data: {
      examNumber: 1,
      clientId: clients[0].id,
      professionalId: professionals[0].id,
      serviceId: services[0].id,
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 14, 0),
      status: 'SCHEDULED',
      createdVia: 'WHATSAPP',
      payment: { create: { amount: 150.00, method: 'PIX', status: 'PENDING' } },
    },
  });

  const appt2 = await prisma.appointment.create({
    data: {
      examNumber: 2,
      clientId: clients[1].id,
      professionalId: professionals[1].id,
      serviceId: services[2].id,
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 10, 0),
      status: 'CONFIRMED',
      createdVia: 'DASHBOARD',
      payment: { create: { amount: 220.00, method: 'CREDIT_CARD', status: 'PAID', paidAt: new Date() } },
    },
  });

  const appt3 = await prisma.appointment.create({
    data: {
      examNumber: 3,
      clientId: clients[2].id,
      professionalId: professionals[2].id,
      serviceId: services[1].id,
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 16, 30),
      status: 'COMPLETED',
      createdVia: 'WHATSAPP',
      payment: { create: { amount: 80.00, method: 'CASH', status: 'CANCELLED' } },
    },
  });

  console.log(`✅ 3 agendamentos criados`);

  // Metas mensais
  await Promise.all(professionals.map((p) =>
    prisma.monthlyGoal.upsert({
      where: { professionalId_month_year: { professionalId: p.id, month: now.getMonth() + 1, year: now.getFullYear() } },
      update: {},
      create: { professionalId: p.id, month: now.getMonth() + 1, year: now.getFullYear(), goalAmount: 10000 },
    })
  ));
  console.log(`✅ Metas mensais criadas`);

  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('📧 Login: admin@agendaja.com');
  console.log('🔑 Senha: Admin@123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
