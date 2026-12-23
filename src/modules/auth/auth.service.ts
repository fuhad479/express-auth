import { OAuth2Client } from "google-auth-library";
import { prisma } from "../../lib/prisma.ts";

import jwt from "jsonwebtoken";

export async function signinWithGoogle(idToken: string) {
  try {
    const googleAuth = new OAuth2Client({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    });

    const ticket = await googleAuth.verifyIdToken({ idToken });
    const payload = ticket.getPayload();

    if (!payload) throw new Error("Authorization failed");

    const user = await prisma.user.findFirst({
      where: { email: payload.email! },
      omit: { password: true },
    });

    if (user) {
      const accessToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET!,
        { expiresIn: "15MINUTE" },
      );
      const refreshToken = jwt.sign({}, process.env.JWT_SECRET!, {
        expiresIn: "1HOUR",
      });

      return { user: user, accessToken, refreshToken };
    }

    const newUser = await prisma.user.create({
      data: {
        firstName: payload.family_name! ?? "",
        lastName: payload.given_name! ?? "",
        email: payload.email!,
      },
      omit: { password: true },
    });

    const accessToken = jwt.sign(
      { userId: newUser.id },
      process.env.JWT_SECRET!,
      { expiresIn: "15MINUTE" },
    );
    const refreshToken = jwt.sign({}, process.env.JWT_SECRET!, {
      expiresIn: "1HOUR",
    });

    return { user: newUser, accessToken, refreshToken };
  } catch (error) {
    throw error;
  }
}
