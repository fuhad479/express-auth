import type { NextFunction, Request, Response } from "express";

import { z } from "zod";

export const userSchema = z.object({
  firstName: z.string().trim().min(1, { error: "First name is required" }).max(100),
  lastName: z.string().trim().min(1, { error: "Last name is required" }).max(100),
  password: z
    .string()
    .min(8, { error: "Password must be at least 8 characters" })
    .max(72, { error: "Password must be at most 72 characters" }),
  email: z.email({ error: "Invalid email address" }).trim().toLowerCase(),
});

export const signinSchema = z.object({
  email: z.email({ error: "Invalid email address" }).trim().toLowerCase(),
  password: z.string().min(1, { error: "Password is required" }).max(72),
});

export type User = z.infer<typeof userSchema>;
export type Credentials = z.infer<typeof signinSchema>;

export function validate(schema: z.ZodType) {
  return function (req: Request, res: Response, next: NextFunction) {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0]?.message,
        data: null,
      });
    }

    res.locals.validated = result.data;
    
    next();
  };
}
