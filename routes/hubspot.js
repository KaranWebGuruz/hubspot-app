// const express = require('express');
// const axios = require('axios');
// const isAuthenticated = require('../middleware/isAuthenticated');
// const { updateUserHubspot } = require('../data/users');

// const router = express.Router();

// const {
//   HUBSPOT_CLIENT_ID,
//   HUBSPOT_CLIENT_SECRET,
//   HUBSPOT_REDIRECT_URI
// } = process.env;

// // Scopes needed for association label report
// // const SCOPES = [
// //   'crm.objects.contacts.read',
// //   'crm.objects.companies.read',
// //   'crm.objects.deals.read',
// //   'crm.schemas.contacts.read',
// //   'crm.schemas.companies.read',
// //   'crm.schemas.deals.read',
// //   'oauth'
// // ].join(' ');

// // // ─── GET /hubspot/connect ─────────────────────────────────────────────────────
// // // Redirects user to HubSpot's OAuth authorization page
// // router.get('/connect', isAuthenticated, (req, res) => {
// //   const authUrl = new URL('https://app.hubspot.com/oauth/authorize');
// //   authUrl.searchParams.set('client_id', HUBSPOT_CLIENT_ID);
// //   authUrl.searchParams.set('redirect_uri', HUBSPOT_REDIRECT_URI);
// //   authUrl.searchParams.set('scope', SCOPES);
// //   res.redirect(authUrl.toString());
// // });

// // // ─── GET /hubspot/callback ────────────────────────────────────────────────────
// // // HubSpot redirects back here with ?code=xxx
// // router.get('/callback', isAuthenticated, async (req, res) => {
// //   const { code, error } = req.query;

// //   if (error || !code) {
// //     console.error('HubSpot OAuth error:', error);
// //     req.session.flashError = 'HubSpot connection was denied or failed. Please try again.';
// //     return res.redirect('/dashboard');
// //   }

// //   try {
// //     // Exchange the code for access + refresh tokens
// //     const tokenRes = await axios.post(
// //       'https://api.hubapi.com/oauth/v1/token',
// //       new URLSearchParams({
// //         grant_type:    'authorization_code',
// //         client_id:     HUBSPOT_CLIENT_ID,
// //         client_secret: HUBSPOT_CLIENT_SECRET,
// //         redirect_uri:  HUBSPOT_REDIRECT_URI,
// //         code
// //       }),
// //       { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
// //     );

// //     const { access_token, refresh_token, expires_in } = tokenRes.data;

// //     // Fetch HubSpot portal info so we know which account is connected
// //     const infoRes = await axios.get('https://api.hubapi.com/oauth/v1/access-tokens/' + access_token);
// //     const { hub_id, hub_domain, user: hsUser } = infoRes.data;

// //     // Save tokens to the in-memory user (req.user.id)
// //     const hubspotData = {
// //       accessToken:  access_token,
// //       refreshToken: refresh_token,
// //       expiresAt:    Date.now() + expires_in * 1000,
// //       portalId:     hub_id,
// //       portalDomain: hub_domain,
// //       hsUser
// //     };

// //     updateUserHubspot(req.user.id, hubspotData);

// //     // Also update req.user in session so the dashboard reads it immediately
// //     req.user.hubspot = hubspotData;

// //     req.session.flashSuccess = `Connected to HubSpot portal: ${hub_domain || hub_id}`;
// //     res.redirect('/dashboard');

// //   } catch (err) {
// //     console.error('HubSpot token exchange failed:', err?.response?.data || err.message);
// //     req.session.flashError = 'Failed to connect HubSpot. Please try again.';
// //     res.redirect('/dashboard');
// //   }
// // });

// // // ─── GET /hubspot/disconnect ──────────────────────────────────────────────────
// // router.get('/disconnect', isAuthenticated, (req, res) => {
// //   updateUserHubspot(req.user.id, null);
// //   req.user.hubspot = null;
// //   req.session.flashSuccess = 'HubSpot account disconnected.';
// //   res.redirect('/dashboard');
// // });

// // module.exports = router;





// // const express = require('express');
// // const axios = require('axios');
// // const isAuthenticated = require('../middleware/isAuthenticated');
// // const { updateUserHubspot } = require('../data/users');

// // const router = express.Router();

// // const {
// //   HUBSPOT_CLIENT_ID,
// //   HUBSPOT_CLIENT_SECRET,
// //   HUBSPOT_REDIRECT_URI
// // } = process.env;

// // // Scopes needed for association label report
// const SCOPES = [
//   'crm.objects.contacts.read',
//   'crm.objects.contacts.write',
//   'crm.objects.companies.write',
//   'crm.objects.deals.write',
//   // 'crm.associations.read',
//   // 'crm.associations.write',
//   'crm.objects.deals.read',
//   'crm.schemas.contacts.read',
//   'crm.schemas.companies.read',
//   'oauth'
// ].join(' ');


// // crm.objects.contacts.read,
// //   crm.objects.contacts.write,
// //   crm.objects.companies.write,
// //   crm.objects.deals.write,
// //   crm.associations.read,
// //   crm.associations.write,
// //   crm.objects.companies.read,
// //   crm.objects.deals.read,
// //   crm.schemas.contacts.read,
// //   crm.schemas.companies.read,
// //   crm.schemas.deals.read,  
// //   'crm.objects.contacts.read',
// //   'crm.objects.companies.read',
// //   'crm.objects.deals.read',
// //   'crm.schemas.contacts.read',
// //   'crm.schemas.companies.read',
// //   'crm.schemas.deals.read',
// //   'oauth'

// // ─── GET /hubspot/connect ─────────────────────────────────────────────────────
// // Redirects user to HubSpot's OAuth authorization page
// router.get('/connect', isAuthenticated, (req, res) => {
//   const authUrl = new URL('https://app.hubspot.com/oauth/authorize');
//   authUrl.searchParams.set('client_id', HUBSPOT_CLIENT_ID);
//   authUrl.searchParams.set('redirect_uri', HUBSPOT_REDIRECT_URI);
//   authUrl.searchParams.set('scope', SCOPES);
//   res.redirect(authUrl.toString());
// });

// // ─── GET /hubspot/callback ────────────────────────────────────────────────────
// // HubSpot redirects back here with ?code=xxx
// router.get('/callback', isAuthenticated, async (req, res) => {
//   const { code, error } = req.query;

//   if (error || !code) {
//     console.error('HubSpot OAuth error:', error);
//     req.session.flashError = 'HubSpot connection was denied or failed. Please try again.';
//     return res.redirect('/dashboard');
//   }

//   try {
//     // Exchange the code for access + refresh tokens
//     const tokenRes = await axios.post(
//       'https://api.hubapi.com/oauth/v1/token',
//       new URLSearchParams({
//         grant_type:    'authorization_code',
//         client_id:     HUBSPOT_CLIENT_ID,
//         client_secret: HUBSPOT_CLIENT_SECRET,
//         redirect_uri:  HUBSPOT_REDIRECT_URI,
//         code
//       }),
//       { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
//     );

//     const { access_token, refresh_token, expires_in } = tokenRes.data;

//     // Fetch HubSpot portal info so we know which account is connected
//     const infoRes = await axios.get('https://api.hubapi.com/oauth/v1/access-tokens/' + access_token);
//     const { hub_id, hub_domain, user: hsUser } = infoRes.data;

//     // Save tokens to the in-memory user (req.user.id)
//     const hubspotData = {
//       accessToken:  access_token,
//       refreshToken: refresh_token,
//       expiresAt:    Date.now() + expires_in * 1000,
//       portalId:     hub_id,
//       portalDomain: hub_domain,
//       hsUser
//     };

//     updateUserHubspot(req.user.id, hubspotData);

//     // Also update req.user in session so the dashboard reads it immediately
//     req.user.hubspot = hubspotData;

//     req.session.flashSuccess = `Connected to HubSpot portal: ${hub_domain || hub_id}`;
//     res.redirect('/dashboard');

//   } catch (err) {
//     console.error('HubSpot token exchange failed:', err?.response?.data || err.message);
//     req.session.flashError = 'Failed to connect HubSpot. Please try again.';
//     res.redirect('/dashboard');
//   }
// });

// // ─── GET /hubspot/disconnect ──────────────────────────────────────────────────
// router.get('/disconnect', isAuthenticated, (req, res) => {
//   updateUserHubspot(req.user.id, null);
//   req.user.hubspot = null;
//   req.session.flashSuccess = 'HubSpot account disconnected.';
//   res.redirect('/dashboard');
// });

// module.exports = router;




const express  = require('express');
const axios    = require('axios');
const isAuthenticated = require('../middleware/isAuthenticated');
const User     = require('../models/User');

const router = express.Router();

const { HUBSPOT_CLIENT_ID, HUBSPOT_CLIENT_SECRET, HUBSPOT_REDIRECT_URI } = process.env;

const SCOPES = [
  'oauth',
  'crm.objects.contacts.read',  'crm.objects.contacts.write',
  'crm.objects.companies.read', 'crm.objects.companies.write',
  'crm.objects.deals.read',     'crm.objects.deals.write',
  'crm.schemas.contacts.read',
  'crm.schemas.companies.read',
  'crm.schemas.deals.read',
  // 'crm.associations.read',
  // 'crm.associations.write'
].join(' ');

// ─── GET /hubspot/connect ─────────────────────────────────────────────────────
router.get('/connect', isAuthenticated, (req, res) => {
  const authUrl = new URL('https://app.hubspot.com/oauth/authorize');
  authUrl.searchParams.set('client_id',    HUBSPOT_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', HUBSPOT_REDIRECT_URI);
  authUrl.searchParams.set('scope',        SCOPES);
  res.redirect(authUrl.toString());
});

// ─── GET /hubspot/callback ────────────────────────────────────────────────────
router.get('/callback', isAuthenticated, async (req, res) => {
  const { code, error } = req.query;
  if (error || !code) {
    req.session.flashError = 'HubSpot connection was denied or failed.';
    return res.redirect('/dashboard');
  }

  try {
    const tokenRes = await axios.post(
      'https://api.hubapi.com/oauth/v1/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        client_id:     HUBSPOT_CLIENT_ID,
        client_secret: HUBSPOT_CLIENT_SECRET,
        redirect_uri:  HUBSPOT_REDIRECT_URI,
        code
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const { access_token, refresh_token, expires_in } = tokenRes.data;

    const infoRes = await axios.get(`https://api.hubapi.com/oauth/v1/access-tokens/${access_token}`);
    const { hub_id, hub_domain, user: hsUser } = infoRes.data;

    const hubspot = {
      accessToken:  access_token,
      refreshToken: refresh_token,
      expiresAt:    Date.now() + expires_in * 1000,
      portalId:     String(hub_id),
      portalDomain: hub_domain,
      hsUser
    };

    // Save to MongoDB
    await User.findByIdAndUpdate(req.user._id, { hubspot });

    // Update in-session user object too
    req.user.hubspot = hubspot;

    req.session.flashSuccess = `Connected to HubSpot portal: ${hub_domain || hub_id}`;
    res.redirect('/dashboard');

  } catch (err) {
    console.error('HubSpot token exchange failed:', err?.response?.data || err.message);
    req.session.flashError = 'Failed to connect HubSpot. Please try again.';
    res.redirect('/dashboard');
  }
});

// ─── GET /hubspot/disconnect ──────────────────────────────────────────────────
router.get('/disconnect', isAuthenticated, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    hubspot: { accessToken: null, refreshToken: null, expiresAt: null, portalId: null, portalDomain: null, hsUser: null }
  });
  req.user.hubspot = null;
  req.session.flashSuccess = 'HubSpot account disconnected.';
  res.redirect('/dashboard');
});

module.exports = router;
