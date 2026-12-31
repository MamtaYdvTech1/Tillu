import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { jsonError } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  let body: { token?: string; email?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  if (!body.token && !body.email) {
    return jsonError("Provide an unsubscribe token or email address.", 400);
  }

  const subscriber = body.token
    ? await prisma.newsletterSubscriber.findUnique({
        where: { unsubscribeToken: body.token },
      })
    : await prisma.newsletterSubscriber.findUnique({
        where: { email: body.email!.trim().toLowerCase() },
      });

  if (!subscriber) {
    return jsonError("Subscription record not found.", 404);
  }

  const updated = await prisma.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      status: "UNSUBSCRIBED",
      unsubscribedAt: new Date(),
    },
  });

  return NextResponse.json({
    unsubscribed: true,
    email: updated.email,
    status: updated.status,
  });
}
