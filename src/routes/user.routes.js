import express from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import { getAllUsers, getUserById, updateUserRole, toggleUserStatus, deleteUser } from '../controllers/user.controller.js';
import validate from '../middleware/validate.js';
import { updateRoleSchema } from '../validators/user.validators.js';

const userRoutes = express.Router();
userRoutes.use(authenticate, authorize('admin'));

// GET  
userRoutes.get('/',getAllUsers);

// GET  
userRoutes.get('/:id',getUserById);

// PATCH 
userRoutes.patch('/:id/role',validate(updateRoleSchema),updateUserRole);

// PATCH 
userRoutes.patch('/:id/status',toggleUserStatus);

// DELETE 
userRoutes.delete('/:id',deleteUser);

export default userRoutes;