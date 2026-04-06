import AppError from "../utils/AppError.js";


const handleCastError = (err) =>
  new AppError(`Invalid value '${err.value}' for field '${err.path}'.`, 400);
 
const handleDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return new AppError(`A record with this ${field} already exists.`, 409);
};
 
const handleValidationError = (err) => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation failed: ${messages.join('. ')}`, 400);
};
 

const normalise = (err) => {
  if (err.name === 'CastError')       return handleCastError(err);
  if (err.code  === 11000)            return handleDuplicateKey(err);
  if (err.name  === 'ValidationError') return handleValidationError(err);
  return err;
};
 

const sendError = (err, res) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }
 

  res.status(500).json({
    success: false,
    message: 'Something went wrong on our end. Please try again later.',
  });
};
 

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status     = err.status     || 'error';
 
  const error = normalise(err);
  if (process.env.NODE_ENV === 'development') {
    console.error(`\n[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    console.error(err);
  }
 
  sendError(error, res);
};

export default errorHandler;