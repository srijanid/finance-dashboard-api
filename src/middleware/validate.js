const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = (result.error?.issues || []).map((e) => ({
      field: e.path.join('.') || 'body',
      message: e.message,
    }));

    return res.status(422).json({
      success: false,
      message: 'Validation failed. Please check the highlighted fields.',
      errors,
    });
  }

  req.body = result.data;
  next();
};

export default validate;