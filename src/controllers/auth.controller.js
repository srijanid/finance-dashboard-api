import authService from "../services/auth.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const { user, token } = await authService.registerUser({ name, email, password, role });
    sendSuccess(res, { user, token }, 'Account created successfully.', 201);
  } catch (err) {
    next(err);
  }
};
 
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.loginUser({ email, password });
    sendSuccess(res, { user, token }, 'Login successful.');
  } catch (err) {
    next(err);
  }
};
 

export const getMe = async (req, res, next) => {
  try {
    sendSuccess(res, { user: req.user }, 'Profile fetched successfully.');
  } catch (err) {
    next(err);
  }
};
