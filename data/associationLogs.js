/**
 * In-memory log of every association run.
 * Each entry = one "run" (user clicked Associate).
 * Replace with DB insert later.
 */
const { randomUUID } = require('crypto');

const logs = [];

const createLog = ({ userId, fromObject, toObject, matchProperty, labelName, results }) => {
  const log = {
    id:          randomUUID(),
    userId,
    fromObject,
    toObject,
    matchProperty,
    labelName,
    totalMatched:  results.filter(r => r.status === 'associated').length,
    totalFailed:   results.filter(r => r.status === 'failed').length,
    totalSkipped:  results.filter(r => r.status === 'no_match').length,
    results,         // full row-level detail
    createdAt:   new Date().toISOString()
  };
  logs.unshift(log);   // newest first
  return log;
};

const getLogsByUser   = (userId) => logs.filter(l => l.userId === userId);
const getLogById      = (id)     => logs.find(l => l.id === id) || null;

module.exports = { createLog, getLogsByUser, getLogById };