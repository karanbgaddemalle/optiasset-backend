const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/requireRole');

// GET /api/maintenance — List all maintenance logs (admin)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { search, type, status } = req.query;

    let query = supabaseAdmin
      .from('maintenance_logs')
      .select('*')
      .order('date', { ascending: false });

    if (type) query = query.eq('type', type);
    if (status) query = query.eq('status', status);
    if (search) {
      query = query.or(
        `asset_name.ilike.%${search}%,technician.ilike.%${search}%,id.ilike.%${search}%`
      );
    }

    const { data, error } = await query;

    if (error) throw error;

    const logs = data.map(mapMaintenanceToFrontend);
    res.json(logs);
  } catch (err) {
    console.error('List maintenance error:', err);
    res.status(500).json({ error: 'Failed to fetch maintenance logs' });
  }
});

// GET /api/maintenance/recent — Get recent 5 maintenance logs
router.get('/recent', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('maintenance_logs')
      .select('*')
      .order('date', { ascending: false })
      .limit(5);

    if (error) throw error;

    const logs = data.map(mapMaintenanceToFrontend);
    res.json(logs);
  } catch (err) {
    console.error('Recent maintenance error:', err);
    res.status(500).json({ error: 'Failed to fetch recent maintenance' });
  }
});

// GET /api/maintenance/:id — Get single maintenance log
router.get('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('maintenance_logs')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Maintenance log not found' });
    }

    res.json(mapMaintenanceToFrontend(data));
  } catch (err) {
    console.error('Get maintenance error:', err);
    res.status(500).json({ error: 'Failed to fetch maintenance log' });
  }
});

// POST /api/maintenance — Create a new maintenance log
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { assetId, assetName, type, date, status, description, cost, technician } = req.body;

    if (!assetId || !type || !description) {
      return res.status(400).json({ error: 'assetId, type, and description are required' });
    }

    // If assetName not provided, look it up
    let resolvedAssetName = assetName;
    if (!resolvedAssetName) {
      const { data: asset } = await supabaseAdmin
        .from('assets')
        .select('name')
        .eq('id', assetId)
        .single();
      resolvedAssetName = asset?.name || assetId;
    }

    const { data, error } = await supabaseAdmin
      .from('maintenance_logs')
      .insert({
        asset_id: assetId,
        asset_name: resolvedAssetName,
        type,
        date: date || new Date().toISOString().split('T')[0],
        status: status || 'pending',
        description,
        cost: cost || 0,
        technician: technician || '',
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(mapMaintenanceToFrontend(data));
  } catch (err) {
    console.error('Create maintenance error:', err);
    res.status(500).json({ error: 'Failed to create maintenance log' });
  }
});

// PUT /api/maintenance/:id — Update a maintenance log
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { assetId, assetName, type, date, status, description, cost, technician } = req.body;

    const updateData = {};
    if (assetId !== undefined) updateData.asset_id = assetId;
    if (assetName !== undefined) updateData.asset_name = assetName;
    if (type !== undefined) updateData.type = type;
    if (date !== undefined) updateData.date = date;
    if (status !== undefined) updateData.status = status;
    if (description !== undefined) updateData.description = description;
    if (cost !== undefined) updateData.cost = cost;
    if (technician !== undefined) updateData.technician = technician;

    const { data, error } = await supabaseAdmin
      .from('maintenance_logs')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Maintenance log not found' });

    res.json(mapMaintenanceToFrontend(data));
  } catch (err) {
    console.error('Update maintenance error:', err);
    res.status(500).json({ error: 'Failed to update maintenance log' });
  }
});

// DELETE /api/maintenance/:id — Delete a maintenance log
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('maintenance_logs')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Maintenance log deleted successfully' });
  } catch (err) {
    console.error('Delete maintenance error:', err);
    res.status(500).json({ error: 'Failed to delete maintenance log' });
  }
});

// Map DB row to frontend format
function mapMaintenanceToFrontend(row) {
  return {
    id: row.id,
    assetId: row.asset_id,
    assetName: row.asset_name,
    type: row.type,
    date: row.date,
    status: row.status,
    description: row.description,
    cost: row.cost,
    technician: row.technician,
  };
}

module.exports = router;
