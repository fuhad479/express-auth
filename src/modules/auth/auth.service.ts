import type { Credentials, User } from "../../middlewares/signup-validator.ts";

import { userRepository } from "../user/user.repository.ts";
import { issueTokens } from "./token.service.ts";

import { OAuth2Client } from "google-auth-library";
import { ConflictError, UnauthorizedError } from "../../lib/errors.ts";

import bcrypt from "bcrypt";

const googleAuth = new OAuth2Client({
  clientId: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
});

async function verifyGoogleToken(idToken: string) {
  const ticket = await googleAuth
    .verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID! })
    .catch(() => null);

  const payload = ticket?.getPayload();

  if (!payload?.email || !payload.email_verified) {
    throw new UnauthorizedError("Authorization failed");
  }

  return payload;
}

export async function signinWithGoogle(idToken: string) {
  const payload = await verifyGoogleToken(idToken);
  const email = payload.email!.toLowerCase();

  const user =
    (await userRepository.findByEmail(email)) ??
    (await userRepository.create({
      email,
      firstName: payload.given_name ?? "",
      lastName: payload.family_name ?? "",
    }));

  return { user, ...issueTokens(user.id) };
}

export async function signupWithEmailAndPassword(input: User) {
  const exists = await userRepository.findByEmail(input.email);
  
  if (exists) {
    throw new ConflictError("Email already registered");
  }

  const password = await bcrypt.hash(input.password, 10);

  return userRepository.create({ ...input, password });
}

// Compared against when the user doesn't exist, so response time doesn't
// reveal whether an email is registered.
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

export async function signinWithEmailAndPassword({
  email,
  password,
}: Credentials) {
  const found = await userRepository.findByEmailWithPassword(email);

  // Google-only accounts have no usable password hash.
  const hash = found?.password || DUMMY_HASH;
  const matches = await bcrypt.compare(password, hash);

  if (!found || !found.password || !matches) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const { password: _password, ...user } = found;

  return { user, ...issueTokens(user.id) };
}
