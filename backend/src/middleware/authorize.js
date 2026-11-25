const HttpError = require('../utils/HttpError');
const UserModel = require('../models/userModel');

module.exports = (...roles) => async (req, res, next) => {
  const user = await UserModel.findById(req.userId);
  if (!user) return next(new HttpError(401, 'Authentication required'));
  if (!roles.includes(user.role)) {
    return next(new HttpError(403, 'You do not have permission to do this'));
  }
  req.user = user;
  next();
};
