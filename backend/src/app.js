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
			`SELECT c.id, c."Name" AS title, u.name AS author_name, c."Access" AS access
			 FROM "Courses" c
			 LEFT JOIN "Users" u ON u.id = c."Author"
			 WHERE c.id = $1`,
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
			description: '',
			date: '',
			datetime: '',
			category: { title: course.access || 'public', href: '#' },
			author: {
				name: course.author_name || 'Autor',
				role: 'Autor',
				href: '#',
				imageUrl: 'src/assets/Profile_avatar_placeholder_large.png',
			},
			membersCount: 0,
			tags: ['#course'],
			materials: materialsRes.rows,
		};

		res.json(mapped);
	} catch (err) {
		console.error('GET /api/courses/:id error', err);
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

// Global error handler (minimal)
app.use((err, req, res, next) => {
	console.error('Unhandled error', err);
	res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
	console.log(`Backend listening on port ${PORT}`);
});
