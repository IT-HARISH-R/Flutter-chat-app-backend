const User = require('../model/User');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email }))
      return res.status(409).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, passwordHash: password });
    const accessToken  = signAccess({ id: user._id, role: user.role });
    const refreshToken = signRefresh({ id: user._id });
    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({ accessToken, refreshToken, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken  = signAccess({ id: user._id, role: user.role });
    const refreshToken = signRefresh({ id: user._id });
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ accessToken, refreshToken, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: 'No token' });
  try {
    const payload = verifyRefresh(refreshToken);
    const user = await User.findById(payload.id);
    if (!user || user.refreshToken !== refreshToken)
      return res.status(403).json({ message: 'Invalid refresh token' });

    const newAccess  = signAccess({ id: user._id, role: user.role });
    const newRefresh = signRefresh({ id: user._id });
    user.refreshToken = newRefresh;
    await user.save();

    res.json({ accessToken: newAccess, refreshToken: newRefresh });
  } catch {
    res.status(403).json({ message: 'Token expired or invalid' });
  }
};

exports.logout = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (user) { user.refreshToken = null; await user.save(); }
  res.json({ message: 'Logged out' });
};