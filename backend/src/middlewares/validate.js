// Valida req.body / req.params / req.query con un esquema Zod.
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return res.status(400).json({
        error: 'Datos inválidos',
        details: result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      });
    }
    if (source === 'body') req.body = result.data;
    else req.valid = { ...(req.valid || {}), [source]: result.data };
    next();
  };
