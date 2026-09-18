import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding real database records for RealTeach AI...');

  // 1. Professor User
  const professor = await prisma.user.upsert({
    where: { email: 'professor@realteach.uz' },
    update: {},
    create: {
      id: 'prof-01',
      email: 'professor@realteach.uz',
      fullName: 'Prof. Alisher Boboyev',
      passwordHash: 'argon2id$v=19$m=65536,t=3,p=4$realteach_secure_hash',
      role: 'PROFESSOR',
      faculty: 'Kompyuter Injiniringi',
      department: 'Dasturiy Taʼminot',
    },
  });

  // 2. INMO Air 3 Glass Device
  const glassDevice = await prisma.glassDevice.upsert({
    where: { id: 'glass-inmo-air3-01' },
    update: {},
    create: {
      id: 'glass-inmo-air3-01',
      userId: professor.id,
      deviceModel: 'INMO Air 3',
      macAddress: '88:C9:E8:4A:2B:11',
      serialNumber: 'INMO-AIR3-UZ-2026-0042',
      isActive: true,
    },
  });

  // 3. Active Lesson Session
  const activeSession = await prisma.lessonSession.upsert({
    where: { id: 'inmo-test-session' },
    update: {},
    create: {
      id: 'inmo-test-session',
      professorId: professor.id,
      glassDeviceId: glassDevice.id,
      courseName: 'Maʼlumotlar Tuzilmalari va Algoritmlar',
      groupName: 'DI-21',
      topicTitle: 'B-Daraxtlar va Balanslash',
      classroomMode: 'STEALTH_COPILOT',
      status: 'ACTIVE_IN_PROGRESS',
      lessonPlan: {
        steps: [
          { index: 1, title: 'Kirish & Takrorlash', minutes: 10, keywords: ['Ikkilik daraxt', 'Qidiruv'] },
          { index: 2, title: 'B-Daraxtlar Tuzilishi', minutes: 20, keywords: ['Balanslash', 'Disk bloklari', 'O(log N)'] },
          { index: 3, title: 'Amaliy Misollar & Kod', minutes: 10, keywords: ['Insert', 'Split node'] },
          { index: 4, title: 'Xulosa & Savol-javob', minutes: 5, keywords: ['Xotira optimallash'] },
        ],
      },
    },
  });

  // 4. Student Profiles (Group DI-21)
  const students = [
    {
      studentCode: 'st-204',
      fullName: 'Javohir Aliyev',
      groupName: 'DI-21',
      gpa: 3.85,
      classroomSector: 'FRONT_CENTER',
      weakTopics: ['Rekursiya', 'Disk bloklari'],
      suggestedQuestion: 'Ikkilik qidiruv va B-Daraxt daraxtlari o‘rtasidagi asosiy farq nima?',
      lastInteraction: '12 daqiqa oldin',
    },
    {
      studentCode: 'st-205',
      fullName: 'Madina Karimova',
      groupName: 'DI-21',
      gpa: 3.92,
      classroomSector: 'FRONT_LEFT',
      weakTopics: ['Balanslash', 'Qizil-qora daraxtlar'],
      suggestedQuestion: 'B-daraxtda tugun to‘lganda qaysi element ota tugunga ko‘tariladi?',
      lastInteraction: '25 daqiqa oldin',
    },
    {
      studentCode: 'st-206',
      fullName: 'Sardorbek Rahimov',
      groupName: 'DI-21',
      gpa: 3.42,
      classroomSector: 'BACK_RIGHT',
      weakTopics: ['O(log N) asimptotika', 'B+ daraxt'],
      suggestedQuestion: 'Nima uchun relyatsion maʼlumotlar bazalarida aynan B+ daraxtdan foydalaniladi?',
      lastInteraction: 'Dars boshida',
    },
    {
      studentCode: 'st-207',
      fullName: 'Aziza Zokirova',
      groupName: 'DI-21',
      gpa: 3.75,
      classroomSector: 'FRONT_RIGHT',
      weakTopics: ['Xotira optimallash', 'Kesh ierarxiyasi'],
      suggestedQuestion: 'Disk sahifasi o‘lchami (4KB) va B-daraxt tugun o‘lchami o‘rtasidagi bog‘liqlik qanday?',
      lastInteraction: 'Kecha',
    },
    {
      studentCode: 'st-208',
      fullName: 'Bobur Mirzayev',
      groupName: 'DI-21',
      gpa: 3.20,
      classroomSector: 'BACK_LEFT',
      weakTopics: ['Insert amali', 'Split node'],
      suggestedQuestion: 'Minimal darajasi t=3 bo‘lgan B-daraxt tugunida maksimum nechta kalit bo‘lishi mumkin?',
      lastInteraction: '40 daqiqa oldin',
    },
    {
      studentCode: 'st-209',
      fullName: 'Farrux To‘rayev',
      groupName: 'DI-21',
      gpa: 3.60,
      classroomSector: 'BACK_CENTER',
      weakTopics: ['B-daraxtdan element o‘chirish', 'Underflow'],
      suggestedQuestion: 'Tugundagi kalitlar soni t-1 dan kamayib ketganda (underflow) qanday qadamlar bajariladi?',
      lastInteraction: '15 daqiqa oldin',
    },
  ];

  for (const s of students) {
    await prisma.studentProfile.upsert({
      where: { studentCode: s.studentCode },
      update: s,
      create: s,
    });
  }

  console.log(`✅ Seeding complete: 1 professor, 1 glass device, 1 session (${activeSession.id}), ${students.length} students.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
