import jwt from "jsonwebtoken";

export function issueTokens(userId: string) {
  const secret = process.env.JWT_SECRET!;

  return {
    accessToken: jwt.sign({ userId, type: "access" }, secret, {
      expiresIn: "15MINUTES",
    }),
    refreshToken: jwt.sign({ userId, type: "refresh" }, secret, {
      expiresIn: "1HOUR",
    }),
  };
}
