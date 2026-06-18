const express = require('express');
const isAuthenticated = require('../middleware/isAuthenticated');
const { ensureHubspotToken } = require('../services/hubspotAuth');
const router = express.Router();

// GET /dashboard
router.get('/', isAuthenticated, async (req, res) => {
  // Pick up and clear flash messages set by hubspot routes
  let flashSuccess = req.session.flashSuccess || null;
  let flashError   = req.session.flashError   || null;
  delete req.session.flashSuccess;
  delete req.session.flashError;

  try {
    await ensureHubspotToken(req.user);
  } catch (err) {
    console.error('HubSpot token refresh on dashboard failed:', err?.response?.data || err.message);
    flashError = 'HubSpot token expired and could not be refreshed automatically. Please reconnect HubSpot.';
  }

  res.render('dashboard', {
    user: req.user,
    hubspotConnected: !!req.user.hubspot?.accessToken,
    flashSuccess,
    flashError
  });
});

module.exports = router;