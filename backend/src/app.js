const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const { query } = require('./db');

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Auth: dev-token => userId=1; user-<id> => userId=<id>
app.use((req, res, next) => {
	const auth = req.headers.authorization || '';
	const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
	if (token) {
		if (token === 'dev-token') {
			req.userId = 1;
		} else if (token.startsWith('user-')) {
			const id = Number(token.slice(5));
			if (Number.isFinite(id)) req.userId = id;
		}
	}
	next();
});

// Health
app.get('/api/health', (req, res) => {
	res.json({ ok: true });
});

// POST /api/register — create a new user
app.post('/api/register', async (req, res) => {
	try {
		const { name, email, password } = req.body || {};
		const errors = [];
		if (!name || !name.toString().trim()) errors.push('Name is required');
		if (!email || !email.toString().trim()) errors.push('Email is required');
		if (!password || !password.toString().trim()) errors.push('Password is required');
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (email && !emailRegex.test(String(email))) errors.push('Invalid email format');
		if (errors.length) return res.status(400).json({ error: errors.join(', ') });

		// Check if email exists
		const exists = await query(`SELECT id FROM users WHERE email = $1 LIMIT 1`, [email]);
		if (exists.rowCount > 0) return res.status(409).json({ error: 'Email already registered' });

		// Enforce unique password requirement (temporary simplistic rule)
		const passExists = await query(`SELECT id FROM users WHERE password = $1 LIMIT 1`, [password]);
		if (passExists.rowCount > 0) return res.status(409).json({ error: 'Password already in use' });

		// Determine next id explicitly to bypass broken sequence state
		const nextIdRes = await query(`SELECT COALESCE(MAX(id), 0) + 1 AS next FROM users`);
		const nextId = nextIdRes.rows[0].next;
		// Insert user (plaintext password for now; can be replaced with hash later)
		const ins = await query(
			`INSERT INTO users (id, name, email, password) VALUES ($1, $2, $3, $4) RETURNING id, name, email`,
			[nextId, String(name).trim(), String(email).toLowerCase().trim(), String(password)]
		);
		const user = ins.rows[0];
		// Issue a user-specific token so actions apply to the correct user
		res.status(201).json({ userId: user.id, name: user.name, email: user.email, token: `user-${user.id}` });
	} catch (err) {
		console.error('POST /api/register error', err);
		res.status(500).json({ error: 'Registration failed' });
	}
});

// POST /api/login — simple credential check against users table
app.post('/api/login', async (req, res) => {
	try {
		const { email, password } = req.body || {};
		if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });
		const userRes = await query(
			`SELECT id, name, email FROM users WHERE email = $1 AND password = $2 LIMIT 1`,
			[email, password]
		);
		if (userRes.rowCount === 0) return res.status(401).json({ error: 'Invalid email or password' });
		const user = userRes.rows[0];
		// Issue a user-specific token
		res.json({ userId: user.id, name: user.name, email: user.email, token: `user-${user.id}` });
	} catch (err) {
		console.error('POST /api/login error', err);
		res.status(500).json({ error: 'Login failed' });
	}
});

// GET /api/courses — list with author name and members/materials counts, mapped for frontend
app.get('/api/courses', async (req, res) => {
	try {
		const coursesRes = await query(
		    `SELECT 
			    c.id,
			    c.name AS title,
			    u.name AS author_name,
			    COALESCE((SELECT COUNT(*) FROM userscourses uc WHERE uc.courseid = c.id), 0) AS members_count,
			    COALESCE((SELECT COUNT(*) FROM coursematerials cm WHERE cm.courseid = c.id), 0) AS materials_count,
			    c.access AS access
			 FROM courses c
		     LEFT JOIN users u ON u.id = c.author
			 WHERE c.access <> 'hidden'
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

// POST /api/courses — create a new course with materials
app.post('/api/courses', async (req, res) => {
	try {
		const userId = req.userId;
		if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized' });

		const body = req.body || {};
		const title = (body.title || body.name || '').toString().trim();
		const access = (body.access || 'public').toString().trim();
		const materials = Array.isArray(body.materials) ? body.materials : [];

		if (!title) return res.status(400).json({ error: 'Title is required' });

		// Determine next id to avoid broken sequences in DB
		const nextIdRes = await query(`SELECT COALESCE(MAX(id), 0) + 1 AS next FROM courses`);
		const nextId = nextIdRes.rows[0].next;
		// Insert course with explicit id to bypass sequence issues
		const courseRes = await query(
			`INSERT INTO courses (id, name, author, access)
			 VALUES ($1, $2, $3, $4)
			 RETURNING id`,
			[nextId, title, userId, access]
		);
		const courseId = courseRes.rows[0].id;

		// Insert materials with safe defaults
		for (const m of materials) {
			const mName = (m?.name || '').toString();
			const mTypeRaw = (m?.type || 'text').toString();
			const mType = ['text','video','quiz'].includes(mTypeRaw) ? mTypeRaw : 'text';
			let mContent = m?.content;
			if (mContent == null || mContent === '') {
				mContent = '{}';
			} else if (typeof mContent !== 'string') {
				try {
					mContent = JSON.stringify(mContent);
				} catch {
					mContent = '{}';
				}
			}
			// Validate JSON string; fallback to '{}'
			try {
				JSON.parse(mContent);
			} catch {
				mContent = '{}';
			}
			await query(
				`INSERT INTO coursematerials (courseid, name, type, content)
				 VALUES ($1, $2, $3, $4::jsonb)`,
				[courseId, mName, mType, mContent]
			);
		}

		// Auto-enroll author so it appears in user's courses
		await query(
			`INSERT INTO userscourses (userid, courseid)
			 VALUES ($1, $2)
			 ON CONFLICT (userid, courseid) DO NOTHING`,
			[userId, courseId]
		);

		res.status(201).json({ success: true, courseId });
	} catch (err) {
		console.error('POST /api/courses error', err);
		res.status(500).json({ error: 'Failed to create course' });
	}
});

// GET /api/courses/:id — single course with materials
app.get('/api/courses/:id', async (req, res) => {
	const id = Number(req.params.id);
	if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
	try {
		const courseRes = await query(
			`SELECT c.id, c.name AS title, u.name AS author_name, c.access AS access,
					COALESCE((SELECT COUNT(*) FROM userscourses uc WHERE uc.courseid = c.id), 0) AS members_count
			 FROM courses c
			 LEFT JOIN users u ON u.id = c.author
			 WHERE c.id = $1`,
			[id]
		);
		if (courseRes.rowCount === 0) return res.status(404).json({ error: 'Not found' });
		const course = courseRes.rows[0];

		const materialsRes = await query(
			`SELECT cm.uniqueid AS id, cm.courseid AS course_id, cm.content AS content, cm.type AS type, cm.name AS name,
					COALESCE(mp.completed, FALSE) AS completed
			 FROM coursematerials cm
			 LEFT JOIN materialprogress mp ON mp.materialid = cm.uniqueid AND mp.userid = $2
			 WHERE cm.courseid = $1
			 ORDER BY cm.uniqueid`,
			[id, req.userId || null]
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
// GET per-course progress summary
app.get('/api/courses/:id/progress', async (req, res) => {
	const courseId = Number(req.params.id);
	const userId = req.userId || Number(req.query.userId);
	if (!Number.isFinite(courseId)) return res.status(400).json({ error: 'Invalid course id' });
	if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized or missing user' });
	try {
		const totalRes = await query(
			`SELECT COUNT(*)::int AS total FROM coursematerials WHERE courseid = $1`,
			[courseId]
		);
		const compRes = await query(
			`SELECT COUNT(*)::int AS done FROM materialprogress WHERE courseid = $1 AND userid = $2 AND completed = TRUE`,
			[courseId, userId]
		);
		const materialsTotal = totalRes.rows[0].total || 0;
		const materialsCompleted = compRes.rows[0].done || 0;
		const progressPercent = materialsTotal > 0 ? Math.floor((materialsCompleted / materialsTotal) * 100) : 0;
		res.json({ userId, courseId, materialsTotal, materialsCompleted, progressPercent });
	} catch (err) {
		console.error('GET /api/courses/:id/progress error', err);
		res.status(500).json({ error: 'Failed to load progress' });
	}
});

// POST mark a material completed for current user
app.post('/api/courses/:id/materials/:materialId/complete', async (req, res) => {
	const courseId = Number(req.params.id);
	const materialId = Number(req.params.materialId);
	const userId = req.userId || Number(req.body.userId);
	if (!Number.isFinite(courseId) || !Number.isFinite(materialId)) return res.status(400).json({ error: 'Invalid ids' });
	if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized or missing user' });
	try {
		await query(
			`INSERT INTO materialprogress (userid, courseid, materialid, completed, completed_at)
			 VALUES ($1, $2, $3, TRUE, NOW())
			 ON CONFLICT (userid, materialid)
			 DO UPDATE SET completed = TRUE, completed_at = EXCLUDED.completed_at`,
			[userId, courseId, materialId]
		);
		// return updated course progress
		const totalRes = await query(`SELECT COUNT(*)::int AS total FROM coursematerials WHERE courseid = $1`, [courseId]);
		const compRes = await query(`SELECT COUNT(*)::int AS done FROM materialprogress WHERE courseid = $1 AND userid = $2 AND completed = TRUE`, [courseId, userId]);
		const materialsTotal = totalRes.rows[0].total || 0;
		const materialsCompleted = compRes.rows[0].done || 0;
		const progressPercent = materialsTotal > 0 ? Math.floor((materialsCompleted / materialsTotal) * 100) : 0;
		res.json({ userId, courseId, materialsTotal, materialsCompleted, progressPercent });
	} catch (err) {
		console.error('POST /api/courses/:id/materials/:materialId/complete error', err);
		res.status(500).json({ error: 'Failed to complete material' });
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
				 c.name AS title,
				 u2.name AS author_name,
				 c.access AS access,
				 COALESCE((SELECT COUNT(*) FROM userscourses uc2 WHERE uc2.courseid = c.id), 0) AS members_count
			 FROM userscourses uc
			 JOIN courses c ON c.id = uc.courseid
			 LEFT JOIN users u2 ON u2.id = c.author
			 WHERE uc.userid = $1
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
			`SELECT uniqueid AS id, name AS name, type AS type, content AS content
			 FROM coursematerials
			 WHERE courseid = $1
			 ORDER BY uniqueid`,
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
			`INSERT INTO userscourses (userid, courseid) VALUES ($1, $2)
			 ON CONFLICT (userid, courseid) DO NOTHING`,
			[userId, courseId]
		);
		res.status(200).json({ enrolled: true });
	} catch (err) {
		console.error('POST /api/courses/:id/enroll error', err);
		res.status(500).json({ error: 'Failed to enroll' });
	}
});

// POST /api/courses/:id/unenroll — remove enrollment
// DELETE /api/courses/:id/enroll — unenroll current user
app.delete('/api/courses/:id/enroll', async (req, res) => {
	const courseId = Number(req.params.id);
	const userId = req.userId || Number(req.body?.userId);
	if (!Number.isFinite(courseId)) return res.status(400).json({ error: 'Invalid course id' });
	if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized or missing user' });
	try {
		await query(
			`DELETE FROM userscourses WHERE userid = $1 AND courseid = $2`,
			[userId, courseId]
		);
		res.status(200).json({ enrolled: false });
	} catch (err) {
		console.error('DELETE /api/courses/:id/enroll error', err);
		res.status(500).json({ error: 'Failed to unenroll' });
	}
});

// POST /api/courses/:id/complete — mark as completed (points = 100)
app.post('/api/courses/:id/complete', async (req, res) => {
	const courseId = Number(req.params.id);
	const userId = req.userId || Number(req.body.userId);
	if (!Number.isFinite(courseId)) return res.status(400).json({ error: 'Invalid course id' });
	if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized or missing user' });
	try {
		const ucRes = await query(
			`SELECT uniqueid FROM userscourses WHERE userid = $1 AND courseid = $2`,
			[userId, courseId]
		);
		if (ucRes.rowCount === 0) return res.status(400).json({ error: 'User not enrolled in course' });
		const userCourseId = ucRes.rows[0].uniqueid;

		const existing = await query(
			`SELECT uniqueid FROM checkpoints WHERE user_course_id = $1`,
			[userCourseId]
		);
		if (existing.rowCount > 0) {
			await query(
				`UPDATE checkpoints SET points = 100 WHERE user_course_id = $1`,
				[userCourseId]
			);
		} else {
			await query(
				`INSERT INTO checkpoints (user_course_id, points) VALUES ($1, 100)`,
				[userCourseId]
			);
		}
		res.json({ success: true, completed: true });
	} catch (err) {
		console.error('POST /api/courses/:id/complete error', err);
		res.status(500).json({ error: 'Failed to mark as completed' });
	}
});

// GET /api/courses/:id/progress — get completion/progress for a course by current user
app.get('/api/courses/:id/progress', async (req, res) => {
	const courseId = Number(req.params.id);
	const userId = req.userId || Number(req.query.userId);
	if (!Number.isFinite(courseId)) return res.status(400).json({ error: 'Invalid course id' });
	if (!Number.isFinite(userId)) return res.status(401).json({ error: 'Unauthorized or missing user' });
	try {
		const ucRes = await query(
			`SELECT uniqueid FROM userscourses WHERE userid = $1 AND courseid = $2`,
			[userId, courseId]
		);
		if (ucRes.rowCount === 0) return res.json({ courseId, points: 0, completed: false });
		const userCourseId = ucRes.rows[0].uniqueid;
		const cpRes = await query(
			`SELECT points FROM checkpoints WHERE user_course_id = $1`,
			[userCourseId]
		);
		const points = cpRes.rowCount > 0 ? Number(cpRes.rows[0].points) || 0 : 0;
		res.json({ courseId, points, completed: points >= 100 });
	} catch (err) {
		console.error('GET /api/courses/:id/progress error', err);
		res.status(500).json({ error: 'Failed to load progress' });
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
			`SELECT uniqueid FROM userscourses WHERE userid = $1 AND courseid = $2`,
			[userId, courseId]
		);
		if (ucRes.rowCount === 0) return res.status(400).json({ error: 'User not enrolled in course' });
		const userCourseId = ucRes.rows[0].uniqueid;

		// Upsert checkpoint: if exists for this user_course_id, update points; else insert
		const existing = await query(
			`SELECT uniqueid FROM checkpoints WHERE user_course_id = $1`,
			[userCourseId]
		);
		if (existing.rowCount > 0) {
			await query(
				`UPDATE checkpoints SET points = $2 WHERE user_course_id = $1`,
				[userCourseId, points]
			);
		} else {
			await query(
				`INSERT INTO checkpoints (user_course_id, points) VALUES ($1, $2)`,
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
			`SELECT uc.courseid AS course_id, cp.points AS points
			 FROM userscourses uc
			 LEFT JOIN checkpoints cp ON cp.user_course_id = uc.uniqueid
			 WHERE uc.userid = $1
			 ORDER BY uc.courseid`,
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
