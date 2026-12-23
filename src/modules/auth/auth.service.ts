import { OAuth2Client } from "google-auth-library";

export async function signinWithGoogle(idToken: string) {
  try {
    const googleAuth = new OAuth2Client({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    });

    const ticket = await googleAuth.verifyIdToken({ idToken });
    const payload = ticket.getPayload();

    return ticket.getPayload();
  } catch (error) {
    throw new Error("Authorization failed");
  }
}
