// Replaces req.body with only the fields the schema knows.
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    return res.status(400).json({ message: result.error.issues[0].message });
  }

  req.body = result.data;
  next();
};
