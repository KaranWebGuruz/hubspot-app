const mongoose = require('mongoose');

const resultRowSchema = new mongoose.Schema({
  fromId:     String,
  fromName:   String,
  toId:       String,
  toName:     String,
  matchValue: String,
  status:     { type: String, enum: ['associated', 'failed', 'no_match'] },
  reason:     String
}, { _id: false });

const associationLogSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fromObject:    { type: String, required: true },
  targetObject:  { type: String, required: true },
  associationName: { type: String, required: true },
  matchProperty: { type: String, required: true },
  labelName:     { type: String, required: true },
  totalMatched:  { type: Number, default: 0 },
  totalFailed:   { type: Number, default: 0 },
  totalSkipped:  { type: Number, default: 0 }
}, { timestamps: true });

// Index so fetching logs by user is fast
associationLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('AssociationLog', associationLogSchema);