import type { Request, Response } from "express";

import { signinWithGoogle } from "./auth.service.ts";

export async function signin(req: Request, res: Response) {
  try {
    const result = await signinWithGoogle(req.body.idToken);

    res.cookie("token", result.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 900000,
    });

    res.json({
      success: true,
      data: { refreshToken: result.refreshToken },
      message: "Authorization successful",
    });
  } catch (error) {
    console.log("checking error", error);
    
    res.json({
      success: false,
      message: "Authorization failed",
    });
  }
}
