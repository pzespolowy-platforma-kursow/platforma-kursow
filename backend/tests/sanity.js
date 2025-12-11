// Minimal sanity check using global fetch (Node >=18)
(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/courses', {
      headers: { Authorization: 'Bearer dev-token' },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        console.log('Sanity OK: /api/courses returned', data.length, 'courses');
        process.exit(0);
      }
    }
    console.error('Sanity FAIL: unexpected response');
    process.exit(1);
  } catch (err) {
    console.error('Sanity FAIL:', err.message || err);
    process.exit(1);
  }
})();
