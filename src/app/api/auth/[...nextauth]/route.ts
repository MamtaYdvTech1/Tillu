import { NextRequest } from "next/server";
import { handlers } from "@/lib/auth";
import { checkRateLimit, getClientIp, jsonError } from "@/lib/security/rate-limit";

export const { GET } = handlers;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`auth:post:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many authentication attempts. Please wait a minute.", 429);
  }
  return handlers.POST(request);
}
