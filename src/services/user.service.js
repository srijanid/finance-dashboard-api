import mongoose from "mongoose";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/paginate.js";


const getAllUsers = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
 
  // Optional role filter
  const filter = {};
  if (query.role)     filter.role     = query.role;
  if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
 
  const [users, total] = await Promise.all([
    User.find(filter).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);
 
  return { users, pagination: buildPaginationMeta(total, page, limit) };
};
 

const getUserById = async (id) => {
  if (!id) {
    throw new AppError('User ID is required', 400);
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid ID format', 400);
  }

  const user = await User.findById(id).select('-password');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user;
};
 

const updateUserRole = async (id, role) => {
  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true }
  ).select('-password');
 
  if (!user) throw new AppError('User not found.', 404);
  return user;
};
 

const toggleUserStatus = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found.', 404);
 
  user.isActive = !user.isActive;
  await user.save();
  user.password = undefined;
  return user;
};
 

const deleteUser = async (id, requestingUserId) => {
  if (id === requestingUserId.toString()) {
    throw new AppError('You cannot delete your own account.', 400);
  }
 
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError('User not found.', 404);
};
 
export default { getAllUsers, getUserById, updateUserRole, toggleUserStatus, deleteUser };
