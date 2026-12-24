import { prisma } from "../../lib/prisma.ts";
import { Prisma } from "../../generated/prisma/client.ts";
import { ConflictError } from "../../lib/errors.ts";

export type NewUser = {
  email: string;
  firstName: string;
  lastName: string;
  password?: string;
};

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      omit: { password: true },
    });
  },

  // Only login needs the hash, so it is opt-in.
  findByEmailWithPassword(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async create(data: NewUser) {
    try {
      return await prisma.user.create({ data, omit: { password: true } });
    } catch (error) {
      // Covers the race between a "does it exist" check and the insert.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError("Email already registered");
      }
      throw error;
    }
  },
};
