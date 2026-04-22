const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { authenticate } = require('../middleware/auth');
const { requireAdmin, requireAny } = require('../middleware/requireRole');

// GET /api/assets — List all assets (admin) with optional filters
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { search, category, status, location } = req.query;

    let query = supabaseAdmin
      .from('assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (category) query = query.eq('category', category);
    if (status) query = query.eq('status', status);
    if (location) query = query.eq('location', location);
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,serial_number.ilike.%${search}%,id.ilike.%${search}%`
      );
    }

    const { data, error } = await query;

    if (error) throw error;

    // Map snake_case DB columns to camelCase for frontend
    const assets = data.map(mapAssetToFrontend);

    res.json(assets);
  } catch (err) {
    console.error('List assets error:', err);
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});

// GET /api/assets/my — Get assets assigned to current user (employee)
router.get('/my', authenticate, requireAny, async (req, res) => {
  try {
    console.log('Fetching assets for user email:', req.user.email);
    
    // 1. Find the HR employee ID for the authenticated user based on their email
    // Try exact match first
    let empData;
    let empErr;
    
    ({ data: empData, error: empErr } = await supabaseAdmin
      .from('employees')
      .select('id, email, name')
      .eq('email', req.user.email)
      .single());

    // If exact match fails, try case-insensitive
    if (empErr || !empData) {
      console.log('Exact email match failed, trying ilike match');
      ({ data: empData, error: empErr } = await supabaseAdmin
        .from('employees')
        .select('id, email, name')
        .ilike('email', req.user.email)
        .single());
    }

    if (empErr || !empData) {
      console.log('No employee record found for email:', req.user.email);
      // No employee record matches this user yet, so they have no assets
      return res.json([]);
    }

    console.log('Found employee:', empData.id, empData.name, empData.email);

    // 2. Fetch assets using their actual HR employee ID
    const { data, error } = await supabaseAdmin
      .from('assets')
      .select('*')
      .eq('assigned_to_id', empData.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    console.log('Found', data.length, 'assets for employee:', empData.id);
    const assets = data.map(mapAssetToFrontend);
    res.json(assets);
  } catch (err) {
    console.error('My assets error:', err);
    res.status(500).json({ error: 'Failed to fetch your assets' });
  }
});

// GET /api/assets/stats — Get asset statistics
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
    console.error('Asset stats error:', err);
    res.status(500).json({ error: 'Failed to fetch asset stats' });
  }
});

// GET /api/assets/:id — Get single asset
router.get('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('assets')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    res.json(mapAssetToFrontend(data));
  } catch (err) {
    console.error('Get asset error:', err);
    res.status(500).json({ error: 'Failed to fetch asset' });
  }
});

// POST /api/assets — Create a new asset
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      name, category, serialNumber, status,
      assignedTo, assignedToId, location,
      purchaseDate, warrantyExpiry, value, vendor,
    } = req.body;

    if (!name || !category || !serialNumber) {
      return res.status(400).json({ error: 'name, category, and serialNumber are required' });
    }

    const { data, error } = await supabaseAdmin
      .from('assets')
      .insert({
        name,
        category,
        serial_number: serialNumber,
        status: status || 'active',
        assigned_to: assignedTo || null,
        assigned_to_id: assignedToId || null,
        location: location || '',
        purchase_date: purchaseDate || null,
        warranty_expiry: warrantyExpiry || null,
        value: value || 0,
        vendor: vendor || '',
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(mapAssetToFrontend(data));
  } catch (err) {
    console.error('Create asset error:', err);
    res.status(500).json({ error: 'Failed to create asset' });
  }
});

// PUT /api/assets/:id — Update an asset
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      name, category, serialNumber, status,
      assignedTo, assignedToId, location,
      purchaseDate, warrantyExpiry, value, vendor,
    } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (category !== undefined) updateData.category = category;
    if (serialNumber !== undefined) updateData.serial_number = serialNumber;
    if (status !== undefined) updateData.status = status;
    if (assignedTo !== undefined) updateData.assigned_to = assignedTo;
    if (assignedToId !== undefined) updateData.assigned_to_id = assignedToId;
    if (location !== undefined) updateData.location = location;
    if (purchaseDate !== undefined) updateData.purchase_date = purchaseDate;
    if (warrantyExpiry !== undefined) updateData.warranty_expiry = warrantyExpiry;
    if (value !== undefined) updateData.value = value;
    if (vendor !== undefined) updateData.vendor = vendor;

    const { data, error } = await supabaseAdmin
      .from('assets')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Asset not found' });

    res.json(mapAssetToFrontend(data));
  } catch (err) {
    console.error('Update asset error:', err);
    res.status(500).json({ error: 'Failed to update asset' });
  }
});

// DELETE /api/assets/:id — Delete an asset
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('assets')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Asset deleted successfully' });
  } catch (err) {
    console.error('Delete asset error:', err);
    res.status(500).json({ error: 'Failed to delete asset' });
  }
});

// Helper: Map DB row (snake_case) to frontend format (camelCase)
function mapAssetToFrontend(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    serialNumber: row.serial_number,
    status: row.status,
    assignedTo: row.assigned_to,
    assignedToId: row.assigned_to_id,
    location: row.location,
    purchaseDate: row.purchase_date,
    warrantyExpiry: row.warranty_expiry,
    value: row.value,
    vendor: row.vendor,
  };
}

module.exports = router;
