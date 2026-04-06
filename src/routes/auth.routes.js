import express from 'express';
import { register, login, getMe } from '../controllers/auth.controller.js';
import { registerValidators, loginValidators } from '../validators/auth.validators.js';
import validate from '../middleware/validate.js';
import authenticate from '../middleware/authenticate.js';

const authRoutes = express.Router();

// POST
authRoutes.post('/register', validate(registerValidators), register);

// POST
authRoutes.post('/login', validate(loginValidators), login);

// GET
authRoutes.get('/me', authenticate, getMe);

export default authRoutes;