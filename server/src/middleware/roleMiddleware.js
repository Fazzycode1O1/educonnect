const User = require('../models/User');

const authorizeRoles = (...roles) => async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('role');
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied. Insufficient role.' });
    }
    next();
  } catch {
    return res.status(500).json({ success: false, message: 'Server error during role check.' });
  }
};

module.exports = { authorizeRoles };
