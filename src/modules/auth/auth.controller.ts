import type { Request, Response } from "express";

import { signinWithGoogle } from "./auth.service.ts";

export async function signin(req: Request, res: Response) {
  try {
    const tokenPayload = await signinWithGoogle(req.body.idToken);

    console.log("checking token payload", tokenPayload);

    res.json({
      success: true,
      message: "Authorization successful",
    });
  } catch (error) {
    res.json({
      success: false,
      message: "Authorization failed",
    });
  }
}
