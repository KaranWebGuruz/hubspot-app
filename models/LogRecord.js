const mongoose = require('mongoose');

const logRecordSchema = new mongoose.Schema({
  logId:      { type: mongoose.Schema.Types.ObjectId, ref: 'AssociationLog', required: true },
  fromId:     { type: String, required: true },
  fromName:   { type: String, default: null },
  toId:       { type: String, default: null },
  toName:     { type: String, default: null },
  matchValue: { type: String, default: null },
  status:     { type: String, enum: ['associated', 'failed', 'no_match'], required: true },
  reason:     { type: String, default: null }
}, { timestamps: true });

logRecordSchema.index({ logId: 1 });

module.exports = mongoose.model('LogRecord', logRecordSchema);
