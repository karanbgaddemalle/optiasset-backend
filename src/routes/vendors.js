const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { authenticate } = require('../middleware/auth');
const { requireAny } = require('../middleware/requireRole');

// GET /api/vendors — List all vendors
router.get('/', authenticate, requireAny, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('vendors')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    const vendors = data.map(row => ({
      id: row.id,
      name: row.name,
      contact: row.contact,
      email: row.email,
    }));

    res.json(vendors);
  } catch (err) {
    console.error('List vendors error:', err);
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
});

module.exports = router;
