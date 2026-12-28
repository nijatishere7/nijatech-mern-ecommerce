// Packages
import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { z, ZodType } from "zod";

// A handler that runs after validate(schema), so it knows the fields of req.body.
export type BodyHandler<
  Schema extends ZodType,
  Params = ParamsDictionary,
> = RequestHandler<Params, any, z.infer<Schema>>;

// Replaces req.body with only the fields the schema knows.
export const validate =
  <Body>(schema: ZodType<Body>): RequestHandler<any, any, Body> =>
  (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      return res.status(400).json({ message: result.error.issues[0].message });
    }

    req.body = result.data;
    next();
  };
