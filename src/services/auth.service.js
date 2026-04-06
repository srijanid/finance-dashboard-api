import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const registerUser = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({ name, email, password, role });
  const token = user.getSignedToken();

  const userObj = user.toObject();
  delete userObj.password;

  return { user: userObj, token };
};

const loginUser = async ({ email, password }) => {
  
  const user = await User.findOne({ email }).select("+password");;

  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  const token = user.getSignedToken();
  const userObj = user.toObject();
  delete userObj.password;

  return { user: userObj, token };
};

export default{ registerUser, loginUser };