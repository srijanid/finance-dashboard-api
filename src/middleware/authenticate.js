import jwt from 'jsonwebtoken';

import User from '../models/User.js';
import AppError from '../utils/AppError.js';
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
 
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a Bearer token.', 401));
    }
 
    const token = authHeader.split(' ')[1];
 
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Your session has expired. Please log in again.', 401));
      }
      return next(new AppError('Invalid token. Please log in again.', 401));
    }
 
    // Fetch user to confirm they still exist and are active
    const user = await User.findById(decoded.id);
 
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }
 
    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
    }
 
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
 
export default authenticate;
