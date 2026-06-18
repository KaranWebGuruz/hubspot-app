const mongoose = require('mongoose');
 
const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  hubspot: {
    accessToken:  { type: String, default: null },
    refreshToken: { type: String, default: null },
    expiresAt:    { type: Number, default: null },
    portalId:     { type: String, default: null },
    portalDomain: { type: String, default: null },
    hsUser:       { type: String, default: null }
  }
}, { timestamps: true });
 
module.exports = mongoose.model('User', userSchema);
 