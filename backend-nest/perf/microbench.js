require('ts-node').register({ transpileOnly: true });
// enable TS path mapping (resolve imports like 'src/prisma/...')
const tsconfigPaths = require('tsconfig-paths');
// register with empty `paths` if none are defined in tsconfig to avoid runtime errors
tsconfigPaths.register({ baseUrl: './', paths: {} });
const { performance } = require('perf_hooks');
const { CoursesService } = require('../src/courses/courses.service');
const { MaterialsService } = require('../src/materials/materials.service');
const { UsersService } = require('../src/users/users.service');
const { AuthService } = require('../src/auth/auth.service');

// Decide whether to use real DB or mock
const useRealDb = process.env.REAL_DB === '1' || process.env.REAL_DB === 'true';

// Lightweight prisma mock returning benign values so methods don't throw
const prismaMock = {
  courses: {
    create: async () => ({}),
    findMany: async () => [],
    findUnique: async ({ where }) => ({ id: where?.id ?? 1, access: 'public', author: 1 }),
    update: async () => ({}),
    count: async () => 1,
  },
  coursematerials: {
    findMany: async () => [],
    findUnique: async () => ({ uniqueid: 1, courseid: 1 }),
    count: async () => 1,
    create: async () => ({}),
    update: async () => ({}),
  },
  userscourses: {
    findUnique: async ({ where }) => ({ uniqueid: 1 }),
    create: async () => ({ uniqueid: 1 }),
  },
  usersmaterialprogress: {
    findUnique: async () => null,
    create: async () => ({}),
    update: async () => ({}),
    count: async () => 0,
  },
  materialpages: {
    findFirst: async () => ({ page_number: 1, content: 'x' }),
    count: async () => 1,
  },
  users: {
    findMany: async () => [],
    findUnique: async () => ({ id: 1, email: 'a@b.com', name: 'A', password: '$2b$10$hash' }),
    create: async () => ({ id: 1, email: 'a@b.com', name: 'A' }),
  },
};

// Simple mocks for AuthService dependencies
const usersServiceMock = {
  findByEmail: async (email) => ({ id: 1, email, name: 'A', password: '$2b$10$hash' }),
  create: async (dto) => ({ id: 2, email: dto.email, name: dto.name }),
};
const jwtServiceMock = { signAsync: async (p) => 'token' };

async function runBenchmark(fn, name, warmups = 100, iterations = 1000) {
  for (let i = 0; i < warmups; i++) {
    try { await fn(); } catch (e) { /* ignore */ }
  }

  const times = [];
  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    try { await fn(); } catch (e) { /* ignore */ }
    const t1 = performance.now();
    times.push(t1 - t0);
  }

  const sum = times.reduce((a, b) => a + b, 0);
  const avg = sum / times.length;
  const min = Math.min(...times);
  const max = Math.max(...times);
  const variance = times.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / times.length;
  const stddev = Math.sqrt(variance);

  console.log(`${name} -> avg: ${avg.toFixed(4)} ms, min: ${min.toFixed(4)} ms, max: ${max.toFixed(4)} ms, stddev: ${stddev.toFixed(4)} ms`);
}

(async () => {
  // prepare prisma (real or mock)
  let prisma = prismaMock;
  if (useRealDb) {
    console.log('REAL_DB=1 detected — connecting to real database via PrismaService...');
    // import PrismaService class (ts file) and instantiate it
    const { PrismaService } = require('../src/prisma/prisma.service');
    prisma = new PrismaService();
    try {
      await prisma.$connect();
      console.log('Connected to the database.');
    } catch (e) {
      console.error('Failed to connect to DB:', e.message || e);
      process.exit(1);
    }
  }

  // instantiate services with chosen prisma
  const coursesService = new CoursesService(prisma);
  const materialsService = new MaterialsService(prisma);
  const usersService = new UsersService(prisma);
  const authService = new AuthService(usersServiceMock, jwtServiceMock);

  const tests = [
    { name: 'courses.create', fn: () => coursesService.create({ name: 'x', access: 'public' }, 1) },
    { name: 'courses.findPublic', fn: () => coursesService.findPublic() },
    { name: 'courses.getMyCourses', fn: () => coursesService.getMyCourses(1) },
    { name: 'courses.findOne', fn: () => coursesService.findOne(1) },
    { name: 'courses.enroll', fn: () => coursesService.enroll(1, 1) },
    { name: 'courses.getCourseContent', fn: () => coursesService.getCourseContent(1, 1) },
    { name: 'courses.addCourseContent', fn: () => coursesService.addCourseContent(1, 1, { name: 'm', type: 'text', content: 'c' }) },
    { name: 'courses.getMaterials', fn: () => coursesService.getMaterials(1, 1) },
    { name: 'courses.completeMaterialInCourse', fn: () => coursesService.completeMaterialInCourse(1, 1, 1) },
    { name: 'courses.getMaterialPage', fn: () => coursesService.getMaterialPage(1, 1, 1, 1) },
    { name: 'courses.getNextMaterialPage', fn: () => coursesService.getNextMaterialPage(1, 1, 1, 1) },
    { name: 'courses.getPreviousMaterialPage', fn: () => coursesService.getPreviousMaterialPage(1, 1, 1, 1) },
    { name: 'courses.viewMaterialPage', fn: () => coursesService.viewMaterialPage(1, 1, 1, 1) },
    { name: 'courses.createMaterialPage', fn: () => coursesService.createMaterialPage(1, 1, { content: 'x' }, 1) },
    { name: 'courses.getAuthoredCourses', fn: () => coursesService.getAuthoredCourses(1) },
    { name: 'materials.completeMaterial', fn: () => materialsService.completeMaterial(1, 1) },
    { name: 'auth.login', fn: () => authService.login({ email: 'a@b.com', password: 'pass' }) },
    { name: 'auth.register', fn: () => authService.register({ email: 'a@b.com', name: 'A', password: 'pass' }) },
    { name: 'users.findByEmail', fn: () => usersService.findByEmail('a@b.com') },
    { name: 'users.create', fn: () => usersService.create({ email: 'new@a.com', name: 'New', password: 'pass' }) },
  ];

  for (const t of tests) {
    await runBenchmark(t.fn, t.name, 100, 1000);
  }
})();
