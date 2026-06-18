/**
 * In-memory store for association run logs.
 * Each log = one "run" (one bulk association job the user submitted).
 */

const { randomUUID } = require('crypto');

const logs = [];   // per-user: { id, userId, createdAt, fromObject, toObject, matchProperty, associationLabel, results[] }

const createLog = ({ userId, fromObject, toObject, fromProperty, toProperty, associationLabel }) => {
  const log = {
    id: randomUUID(),
    userId,
    createdAt:        new Date().toISOString(),
    fromObject,
    toObject,
    fromProperty,
    toProperty,
    associationLabel,
    status:           'running',   // running | done | error
    results:          [],          // { fromId, fromName, toId, toName, status, error }
    summary:          { total: 0, success: 0, failed: 0 }
  };
  logs.push(log);
  return log;
};

const getLogsByUser  = (userId) => logs.filter(l => l.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const getLogById     = (id)     => logs.find(l => l.id === id) || null;

const finalizeLog = (log) => {
  log.summary.total   = log.results.length;
  log.summary.success = log.results.filter(r => r.status === 'associated').length;
  log.summary.failed  = log.results.filter(r => r.status === 'failed').length;
  log.status          = 'done';
};

module.exports = { createLog, getLogsByUser, getLogById, finalizeLog };