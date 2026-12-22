/**
 * Creates Express middleware that validates req.body, req.query, or req.params using Zod.
 */
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(result.error);
    }
    req[source] = result.data;
    return next();
  };
}
