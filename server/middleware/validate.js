import { validationResult } from 'express-validator';

/**
 * Runs after an express-validator chain. If any validation rule failed,
 * responds 400 with a flattened list of field-level messages; otherwise
 * passes control to the next handler.
 */
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    const message = errors
      .array()
      .map((e) => e.msg)
      .join(', ');
    throw new Error(message);
  }
  next();
};
