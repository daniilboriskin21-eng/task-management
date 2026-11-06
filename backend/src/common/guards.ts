import type { FastifyReply, FastifyRequest } from "fastify";
import { UnauthorizedError } from "./errors.js";

// PreHandler хук для обязательной проверки аутентификации
export async function authenticate(
  request: FastifyRequest,
  _reply: FastifyReply,
) {
  try {
    await request.jwtVerify();
  } catch {
    throw new UnauthorizedError("Authentication required");
  }
}
