/**
 * hubspotService.js
 * All HubSpot API calls go through here — keeps routes thin.
 */
const axios = require('axios');

const BASE = 'https://api.hubapi.com';

const client = (token) => axios.create({
  baseURL: BASE,
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
});

// ─── Fetch all properties for an object type ──────────────────────────────────
const getProperties = async (token, objectType) => {
  const res = await client(token).get(`/crm/v3/properties/${objectType}`);
  return res.data.results.map(p => ({
    name:  p.name,
    label: p.label,
    type:  p.type
  }));
};

// ─── Fetch all records of an object, pulling specific properties ──────────────
const getAllRecords = async (token, objectType, properties) => {
  let records = [], after = undefined;
  do {
    const params = { limit: 100, properties: properties.join(',') };
    if (after) params.after = after;
    const res = await client(token).get(`/crm/v3/objects/${objectType}`, { params });
    records = records.concat(res.data.results);
    after = res.data.paging?.next?.after;
  } while (after);
  return records;  // [{ id, properties: { ... } }]
};

// ─── Fetch all association labels between two object types ────────────────────
const getAssociationLabels = async (token, fromObject, toObject) => {
  try {
    const res = await client(token).get(
      `/crm/v4/associations/${fromObject}/${toObject}/labels`
    );
    return res.data.results || [];   // [{ category, typeId, label }]
  } catch {
    return [];
  }
};

// ─── Create a single association with a label ─────────────────────────────────
const createAssociation = async (token, fromObject, fromId, toObject, toId, associationTypeId, associationCategory) => {
  await client(token).put(
    `/crm/v4/objects/${fromObject}/${fromId}/associations/${toObject}/${toId}`,
    [{ associationCategory, associationTypeId }]
  );
};

module.exports = { getProperties, getAllRecords, getAssociationLabels, createAssociation };