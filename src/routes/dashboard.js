const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/requireRole');

// GET /api/dashboard/stats — Asset statistics for dashboard cards
router.get('/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('assets').select('status, value');

    if (error) throw error;

    const stats = {
      total: data.length,
      assigned: data.filter(a => a.status === 'assigned').length,
      maintenance: data.filter(a => a.status === 'maintenance').length,
      retired: data.filter(a => a.status === 'retired').length,
      active: data.filter(a => a.status === 'active').length,
      totalValue: data.reduce((sum, a) => sum + (a.value || 0), 0),
    };

    res.json(stats);
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// GET /api/dashboard/recent-assignments — Latest 5 assigned assets
router.get('/recent-assignments', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('assets')
      .select('*')
      .not('assigned_to', 'is', null)
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) throw error;

    const assets = data.map(row => ({
      id: row.id,
      name: row.name,
      assignedTo: row.assigned_to,
      category: row.category,
      status: row.status,
      purchaseDate: row.purchase_date,
    }));

    res.json(assets);
  } catch (err) {
    console.error('Recent assignments error:', err);
    res.status(500).json({ error: 'Failed to fetch recent assignments' });
  }
});

// GET /api/dashboard/recent-maintenance — Latest 5 maintenance logs
router.get('/recent-maintenance', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('maintenance_logs')
      .select('*')
      .order('date', { ascending: false })
      .limit(5);

    if (error) throw error;

    const logs = data.map(row => ({
      id: row.id,
      assetName: row.asset_name,
      type: row.type,
      date: row.date,
      status: row.status,
      technician: row.technician,
      cost: row.cost,
    }));

    res.json(logs);
  } catch (err) {
    console.error('Recent maintenance error:', err);
    res.status(500).json({ error: 'Failed to fetch recent maintenance' });
  }
});

module.exports = router;
