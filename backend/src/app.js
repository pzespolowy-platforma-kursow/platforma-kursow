const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const { query } = require('./db');

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Dev auth stub: maps Authorization: Bearer dev-token => userId 1
app.use((req, res, next) => {
	const auth = req.headers.authorization || '';
	const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
	if (token === 'dev-token') {
		req.userId = 1; // fixed user for development
	}
	next();
});

// Health
app.get('/api/health', (req, res) => {
	res.json({ ok: true });
});

// GET /api/courses — list with author name and members/materials counts, mapped for frontend
app.get('/api/courses', async (req, res) => {
	try {
		const coursesRes = await query(
			`SELECT 
					c.id,
					c."Name" AS title,
					u.name AS author_name,
					COALESCE((SELECT COUNT(*) FROM "UsersCourses" uc WHERE uc."CourseID" = c.id), 0) AS members_count,
					COALESCE((SELECT COUNT(*) FROM "CourseMaterials" cm WHERE cm."CourseID" = c.id), 0) AS materials_count,
					c."Access" AS access
			 FROM "Courses" c
			 LEFT JOIN "Users" u ON u.id = c."Author"
			 ORDER BY c.id`
		);

		// Map to frontend shape with sensible defaults for missing fields
		const mapped = coursesRes.rows.map(r => ({
			id: r.id,
			title: r.title,
			href: '#',
			description: '',
			date: '',
			datetime: '',
			category: { title: r.access || 'public', href: '#' },
			author: {
				name: r.author_name || 'Autor',
				role: 'Autor',
				href: '#',
				imageUrl: 'src/assets/Profile_avatar_placeholder_large.png',
			},
			membersCount: Number(r.members_count) || 0,
			tags: ['#course'],
		}));

		res.json(mapped);
	} catch (err) {
		console.error('GET /api/courses error', err);
		res.status(500).json({ error: 'Failed to load courses' });
	}
});

// GET /api/courses/:id — single course with materials
app.get('/api/courses/:id', async (req, res) => {
	const id = Number(req.params.id);
	if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
	try {
		const courseRes = await query(
			`SELECT c."id", c."Name" AS title, u.name AS author_name, c."Access" AS access,
					COALESCE((SELECT COUNT(*) FROM "UsersCourses" uc WHERE uc."CourseID" = c.id), 0) AS members_count
			 FROM "Courses" c
			 LEFT JOIN "Users" u ON u.id = c."Author"
			 WHERE c."id" = $1`,
			[id]
		);
		if (courseRes.rowCount === 0) return res.status(404).json({ error: 'Not found' });
		const course = courseRes.rows[0];

		const materialsRes = await query(
			`SELECT "UniqueID" AS id, "CourseID" AS course_id, "Content" AS content, "Type" AS type, "Name" AS name
			 FROM "CourseMaterials"
			 WHERE "CourseID" = $1
			 ORDER BY "UniqueID"`,
			[id]
		);

		const mapped = {
			id: course.id,
			title: course.title,
			href: '#',
			description: 'Opis kursu niedostępny — demo.',
			date: '',
			datetime: '',
			category: { title: course.access || 'public', href: '#' },
			author: {
				name: course.author_name || 'Autor',
				role: 'Autor',
				href: '#',
				imageUrl: 'src/assets/Profile_avatar_placeholder_large.png',
			},
			membersCount: Number(course.members_count) || 0,
			tags: ['#course', `#${course.access || 'public'}`],
			materials: materialsRes.rows,
		};

		res.json(mapped);
	} catch (err) {
		console.error(`GET /api/courses/:id error (id=${id})`, err && err.stack ? err.stack : err);
		res.status(500).json({ error: 'Failed to load course' });
	}
});

// GET /api/users/:id/courses — enrolled courses for a user
app.get('/api/users/:id/courses', async (req, res) => {
	const id = Number(req.params.id);
	if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
	try {
		const enrolledRes = await query(
			`SELECT 
				 c.id,
				 c."Name" AS title,
				 u2.name AS author_name,
				 c."Access" AS access,
				 COALESCE((SELECT COUNT(*) FROM "UsersCourses" uc2 WHERE uc2."CourseID" = c.id), 0) AS members_count
			 FROM "UsersCourses" uc
			 JOIN "Courses" c ON c.id = uc."CourseID"
			 LEFT JOIN "Users" u2 ON u2.id = c."Author"
			 WHERE uc."UserID" = $1
			 ORDER BY c.id`,
			[id]
		);

		const mapped = enrolledRes.rows.map(r => ({
			id: r.id,
			title: r.title,
			href: '#',
			description: '',
			date: '',
			datetime: '',
			category: { title: r.access || 'public', href: '#' },
			author: {
				name: r.author_name || 'Autor',
				role: 'Autor',
				href: '#',
				imageUrl: 'src/assets/Profile_avatar_placeholder_large.png',
			},
			membersCount: Number(r.members_count) || 0,
			tags: ['#course'],
		}));

		res.json(mapped);
	} catch (err) {
		console.error('GET /api/users/:id/courses error', err);
		res.status(500).json({ error: 'Failed to load user courses' });
	}
});

// GET /api/courses/:id/materials — all materials for a given course
app.get('/api/courses/:id/materials', async (req, res) => {
	const id = Number(req.params.id);
	if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
	try {
		const materialsRes = await query(
			`SELECT "UniqueID" AS id, "Name" AS name, "Type" AS type, "Content" AS content
			 FROM "CourseMaterials"
			 WHERE "CourseID" = $1
			 ORDER BY "UniqueID"`,
			[id]
		);
		res.json(materialsRes.rows);
	} catch (err) {
		console.error('GET /api/courses/:id/materials error', err);
		res.status(500).json({ error: 'Failed to load materials' });
	}
});

// POST /api/courses/:id/enroll — enroll current user into a course
app.post('/api/courses/:id/enroll', async (req, res) => {
	const courseId = Number(req.params.id);
	const userId = req.userId || Number(req.body.userId);
	if (!Number.isFinite(courseId)) return res.status(400).json({ error: 'Invalid course id' });
	if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized or missing user' });
	try {
		await query(
			`INSERT INTO "UsersCourses" ("UserID", "CourseID") VALUES ($1, $2)
			 ON CONFLICT ("UserID", "CourseID") DO NOTHING`,
			[userId, courseId]
		);
		res.status(200).json({ ok: true, enrolled: true });
	} catch (err) {
		console.error('POST /api/courses/:id/enroll error', err);
		res.status(500).json({ error: 'Failed to enroll' });
	}
});

// POST /api/courses/:id/checkpoint — add/update a checkpoint for authenticated user
app.post('/api/courses/:id/checkpoint', async (req, res) => {
	const courseId = Number(req.params.id);
	const userId = req.userId || Number(req.body.userId);
	const points = Number(req.body.points || 0);
	if (!Number.isFinite(courseId)) return res.status(400).json({ error: 'Invalid course id' });
	if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized or missing user' });
	try {
		// Find UsersCourses.UniqueID for (user, course)
		const ucRes = await query(
			`SELECT "UniqueID" FROM "UsersCourses" WHERE "UserID" = $1 AND "CourseID" = $2`,
			[userId, courseId]
		);
		if (ucRes.rowCount === 0) return res.status(400).json({ error: 'User not enrolled in course' });
		const userCourseId = ucRes.rows[0].UniqueID;

		// Upsert checkpoint: if exists for this user_course_id, update points; else insert
		const existing = await query(
			`SELECT "UniqueID" FROM "Checkpoints" WHERE user_course_id = $1`,
			[userCourseId]
		);
		if (existing.rowCount > 0) {
			await query(
				`UPDATE "Checkpoints" SET "Points" = $2 WHERE user_course_id = $1`,
				[userCourseId, points]
			);
		} else {
			await query(
				`INSERT INTO "Checkpoints" (user_course_id, "Points") VALUES ($1, $2)`,
				[userCourseId, points]
			);
		}
		res.json({ ok: true, courseId, points });
	} catch (err) {
		console.error('POST /api/courses/:id/checkpoint error', err);
		res.status(500).json({ error: 'Failed to update checkpoint' });
	}
});

// GET /api/users/:id/progress — summary of checkpoints for a user
app.get('/api/users/:id/progress', async (req, res) => {
	const userId = Number(req.params.id);
	if (!Number.isFinite(userId)) return res.status(400).json({ error: 'Invalid user id' });
	try {
		const progressRes = await query(
			`SELECT uc."CourseID" AS course_id, cp."Points" AS points
			 FROM "UsersCourses" uc
			 LEFT JOIN "Checkpoints" cp ON cp.user_course_id = uc."UniqueID"
			 WHERE uc."UserID" = $1
			 ORDER BY uc."CourseID"`,
			[userId]
		);
		res.json(progressRes.rows.map(r => ({ courseId: r.course_id, points: Number(r.points) || 0 })));
	} catch (err) {
		console.error('GET /api/users/:id/progress error', err);
		res.status(500).json({ error: 'Failed to load progress' });
	}
});

// Global error handler (minimal)
app.use((err, req, res, next) => {
	console.error('Unhandled error', err);
	res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
	console.log(`Backend listening on port ${PORT}`);
});
