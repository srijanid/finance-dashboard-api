import userService from "../services/user.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const getAllUsers = async (req, res, next) => {
  try {
    const { users, pagination } = await userService.getAllUsers(req.query);
    sendSuccess(res, { users }, 'Users fetched successfully.', 200, pagination);
  } catch (err) {
    next(err);
  }
};
 

//  Admin - only routes below
export const getUserById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const user = await userService.getUserById(id);
    sendSuccess(res, { user }, 'User fetched successfully.');
  } catch (err) {
    next(err);
  }
};
 

export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await userService.updateUserRole(req.params.id, role);
    sendSuccess(res, { user }, 'User role updated successfully.');
  } catch (err) {
    next(err);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await userService.toggleUserStatus(req.params.id);
    const statusMsg = user.isActive ? 'activated' : 'deactivated';
    sendSuccess(res, { user }, `User account ${statusMsg} successfully.`);
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id, req.user._id);
    sendSuccess(res, null, 'User deleted successfully.');
  } catch (err) {
    next(err);
  }
};

