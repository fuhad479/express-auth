import type { Request, Response } from "express";

import {
  signinWithEmailAndPassword,
  signinWithGoogle,
  signupWithEmailAndPassword,
} from "./auth.service.ts";

// Express 5 forwards rejected async handlers to the error middleware.
function setAccessCookie(res: Response, accessToken: string) {
  res.cookie("token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60 * 1000,
  });
}

export async function signinGoogle(req: Request, res: Response) {
  const result = await signinWithGoogle(req.body.idToken);

  setAccessCookie(res, result.accessToken);

  res.json({
    success: true,
    message: "Authorization successful",
    data: { user: result.user, refreshToken: result.refreshToken },
  });
}

export async function signin(_req: Request, res: Response) {
  const result = await signinWithEmailAndPassword(res.locals.validated);

  setAccessCookie(res, result.accessToken);

  res.json({
    success: true,
    message: "Authorization successful",
    data: { user: result.user, refreshToken: result.refreshToken },
  });
}

export async function signup(_req: Request, res: Response) {
  const user = await signupWithEmailAndPassword(res.locals.validated);

  res.status(201).json({
    success: true,
    message: "User registration successful",
    data: user,
  });
}
