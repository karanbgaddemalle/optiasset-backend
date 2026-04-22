const jwt = require('jsonwebtoken');
const { supabaseAdmin } = require('../config/supabase');

/**
 * Middleware: Verify Supabase JWT from Authorization header.
 * Attaches `req.user` with { id, email, role }.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.split(' ')[1];

    // Verify token remotely using Supabase Auth (bulletproof validation)
    const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);

    if (authError || !authData?.user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Fetch the user's profile to get their role
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (error || !profile) {
      return res.status(401).json({ error: 'User profile not found' });
    }

    req.user = {
      id: authData.user.id,
      email: authData.user.email,
      role: profile.role,
      name: profile.name,
      department: profile.department,
    };

    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
}

module.exports = { authenticate };
