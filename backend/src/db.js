/**
 * Simple PostgreSQL connection helper using `pg` Pool.
 *
 * Exports:
 * - `query(text, params)` - convenience wrapper for `pool.query`
 * - `getClient()` - acquire a client for transaction control
 * - `pool` - the raw Pool instance
 *
 * Configuration:
 * - Prefer `DATABASE_URL` env var (Heroku/containers). Example:
 *     postgres://user:pass@host:port/dbname
 * - Or use standard PG_ env vars: `PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGPORT`.
 * - In production with self-signed certs, set `NODE_ENV=production` and provide
 *   an appropriate `DATABASE_URL`; this file will enable minimal SSL handling.
 */

const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || null;

const pool = new Pool(
	connectionString
		? {
				connectionString,
				ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
			}
		: {
				host: process.env.PGHOST || 'localhost',
				port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
				user: process.env.PGUSER || process.env.DB_USER || undefined,
				password: process.env.PGPASSWORD || process.env.DB_PASSWORD || undefined,
				database: process.env.PGDATABASE || process.env.DB_NAME || undefined,
			}
);

async function testConnection(retries = 5, delayMs = 500) {
	for (let attempt = 1; attempt <= retries; attempt++) {
		try {
			const res = await pool.query('SELECT 1 as ok');
			// eslint-disable-next-line no-console
			console.log('Postgres: connection ok', res.rows && res.rows[0]);
			return;
		} catch (err) {
			if (attempt === retries) {
				// eslint-disable-next-line no-console
				console.error('Postgres: connection test failed', err.message || err);
				return;
			}
			await new Promise((r) => setTimeout(r, delayMs));
		}
	}
}

// Run a quick test in non-test environments so developer sees connection errors early
if (process.env.NODE_ENV !== 'test') {
	testConnection();
}

module.exports = {
	query: (text, params) => pool.query(text, params),
	getClient: () => pool.connect(),
	pool,
};

