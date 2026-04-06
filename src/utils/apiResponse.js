// Send success response
export const sendSuccess = (res, data = null, message = 'Success', statusCode = 200, pagination = null) => {
  const payload = { success: true, message };
  if (data !== null)      payload.data       = data;
  if (pagination !== null) payload.pagination = pagination;
  return res.status(statusCode).json(payload);
};

// Send error response
export const sendError = (res, message = 'Something went wrong', statusCode = 500, errors = null) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};
