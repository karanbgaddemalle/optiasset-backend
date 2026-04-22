const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const { authenticate } = require('../middleware/auth');
const { requireAdmin, requireEmployee, requireAny } = require('../middleware/requireRole');

// GET /api/issues — List all issue reports (admin)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('issue_reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const issues = data.map(mapIssueToFrontend);
    res.json(issues);
  } catch (err) {
    console.error('List issues error:', err);
    res.status(500).json({ error: 'Failed to fetch issue reports' });
  }
});

// GET /api/issues/my — Get current user's issue reports (employee)
router.get('/my', authenticate, requireAny, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('issue_reports')
      .select('*')
      .eq('reported_by', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const issues = data.map(mapIssueToFrontend);
    res.json(issues);
  } catch (err) {
    console.error('My issues error:', err);
    res.status(500).json({ error: 'Failed to fetch your issues' });
  }
});

// POST /api/issues — Submit a new issue report (employee)
router.post('/', authenticate, requireAny, async (req, res) => {
  try {
    const { assetId, issueType, priority, description } = req.body;

    if (!assetId || !description) {
      return res.status(400).json({ error: 'assetId and description are required' });
    }

    // Look up asset name
    const { data: asset } = await supabaseAdmin
      .from('assets')
      .select('name')
      .eq('id', assetId)
      .single();

    const { data, error } = await supabaseAdmin
      .from('issue_reports')
      .insert({
        asset_id: assetId,
        asset_name: asset?.name || assetId,
        issue_type: issueType || 'other',
        priority: priority || 'medium',
        description,
        status: 'open',
        reported_by: req.user.id,
        reported_by_name: req.user.name,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(mapIssueToFrontend(data));
  } catch (err) {
    console.error('Create issue error:', err);
    res.status(500).json({ error: 'Failed to submit issue report' });
  }
});

// PUT /api/issues/:id — Update issue status (admin)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    const updateData = {};
    if (status !== undefined) updateData.status = status;
    if (adminNotes !== undefined) updateData.admin_notes = adminNotes;

    const { data, error } = await supabaseAdmin
      .from('issue_reports')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Issue not found' });

    res.json(mapIssueToFrontend(data));
  } catch (err) {
    console.error('Update issue error:', err);
    res.status(500).json({ error: 'Failed to update issue' });
  }
});

// Map DB row to frontend format
function mapIssueToFrontend(row) {
  return {
    id: row.id,
    assetId: row.asset_id,
    assetName: row.asset_name,
    issueType: row.issue_type,
    priority: row.priority,
    description: row.description,
    status: row.status,
    reportedBy: row.reported_by,
    reportedByName: row.reported_by_name,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
  };
}

module.exports = router;
