const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role:         { type: String, enum: ['user', 'admin'], default: 'user' },
  refreshToken: { type: String },       // store latest refresh token
  createdAt:    { type: Date, default: Date.now },
});

// Hash before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

// Compare method
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

// Never expose hash in JSON
userSchema.set('toJSON', {
  transform: (_, ret) => { delete ret.passwordHash; delete ret.refreshToken; return ret; }
});

module.exports = mongoose.model('User', userSchema);