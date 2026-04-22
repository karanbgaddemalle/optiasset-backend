const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { authenticate } = require('../middleware/auth');
const { requireAny } = require('../middleware/requireRole');

// GET /api/departments — List all departments
router.get('/', authenticate, requireAny, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('departments')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    const departments = data.map(row => ({
      id: row.id,
      name: row.name,
      employeeCount: row.employee_count,
    }));

    res.json(departments);
  } catch (err) {
    console.error('List departments error:', err);
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
});

module.exports = router;
