const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/requireRole');

// GET /api/employees — List all employees (admin only)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { search, department, status } = req.query;

    let query = supabaseAdmin
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false });

    if (department) query = query.eq('department', department);
    if (status) query = query.eq('status', status);
    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    const employees = data.map(mapEmployeeToFrontend);
    res.json(employees);
  } catch (err) {
    console.error('List employees error:', err);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// GET /api/employees/:id — Get single employee
router.get('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('employees')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(mapEmployeeToFrontend(data));
  } catch (err) {
    console.error('Get employee error:', err);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// POST /api/employees — Create a new employee
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, email, department, role, status } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }

    const { data, error } = await supabaseAdmin
      .from('employees')
      .insert({
        name,
        email,
        department: department || '',
        role: role || '',
        status: status || 'active',
        join_date: new Date().toISOString().split('T')[0],
        assets_assigned: 0,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(mapEmployeeToFrontend(data));
  } catch (err) {
    console.error('Create employee error:', err);
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// PUT /api/employees/:id — Update an employee
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, email, department, role, status, joinDate, assetsAssigned } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (department !== undefined) updateData.department = department;
    if (role !== undefined) updateData.role = role;
    if (status !== undefined) updateData.status = status;
    if (joinDate !== undefined) updateData.join_date = joinDate;
    if (assetsAssigned !== undefined) updateData.assets_assigned = assetsAssigned;

    const { data, error } = await supabaseAdmin
      .from('employees')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Employee not found' });

    res.json(mapEmployeeToFrontend(data));
  } catch (err) {
    console.error('Update employee error:', err);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// DELETE /api/employees/:id — Delete an employee
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('employees')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Delete employee error:', err);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

// Map DB row to frontend format
function mapEmployeeToFrontend(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    department: row.department,
    role: row.role,
    status: row.status,
    joinDate: row.join_date,
    assetsAssigned: row.assets_assigned,
    avatar: row.avatar || null,
  };
}

module.exports = router;
