const axios = require('axios');
const User = require('../models/User');

const HUBSPOT_TOKEN_URL = 'https://api.hubapi.com/oauth/v1/token';
const HUBSPOT_ACCESS_TOKEN_URL = 'https://api.hubapi.com/oauth/v1/access-tokens/';

const isTokenExpired = (hubspot) => {
  if (!hubspot?.accessToken) return true;
  if (!hubspot?.expiresAt) return false;
  return Date.now() >= (hubspot.expiresAt - 60 * 1000);
};

const fetchHubspotPortalInfo = async (accessToken) => {
  const infoRes = await axios.get(`${HUBSPOT_ACCESS_TOKEN_URL}${accessToken}`);
  const { hub_id, hub_domain, user } = infoRes.data;
  return {
    portalId: String(hub_id),
    portalDomain: hub_domain,
    hsUser: user
  };
};

const refreshHubspotToken = async (userId) => {
  const user = await User.findById(userId);
  if (!user?.hubspot?.refreshToken) {
    return null;
  }

  if (!isTokenExpired(user.hubspot)) {
    return user.hubspot;
  }

  const tokenRes = await axios.post(
    HUBSPOT_TOKEN_URL,
    new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: process.env.HUBSPOT_CLIENT_ID,
      client_secret: process.env.HUBSPOT_CLIENT_SECRET,
      refresh_token: user.hubspot.refreshToken
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  const { access_token, refresh_token, expires_in } = tokenRes.data;
  const portalInfo = await fetchHubspotPortalInfo(access_token);

  const hubspot = {
    accessToken: access_token,
    refreshToken: refresh_token || user.hubspot.refreshToken,
    expiresAt: Date.now() + expires_in * 1000,
    ...portalInfo
  };

  user.hubspot = hubspot;
  await user.save();

  return hubspot;
};

const ensureHubspotToken = async (user) => {
  if (!user?._id) return null;
  if (!user.hubspot?.refreshToken) return user.hubspot || null;

  if (!isTokenExpired(user.hubspot)) {
    return user.hubspot;
  }

  const refreshedHubspot = await refreshHubspotToken(user._id);
  if (refreshedHubspot) {
    user.hubspot = refreshedHubspot;
  }
  return refreshedHubspot;
};

module.exports = {
  ensureHubspotToken,
  refreshHubspotToken,
  isTokenExpired
};