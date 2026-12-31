import { NextRequest, NextResponse } from "next/server";
import { PollStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { pollVoteSchema } from "@/lib/validations/schemas";
import { jsonError } from "@/lib/security/rate-limit";
import { emitRealtimeEvent } from "@/lib/realtime/emitter";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return jsonError("Sign in required to vote in live polls.", 401);
  }

  const { id: pollId } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = pollVoteSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid option", 400);
  }

  const poll = await prisma.poll.findUnique({
    where: { id: pollId },
    include: { options: true },
  });

  if (!poll) {
    return jsonError("Poll not found", 404);
  }

  if (poll.status !== PollStatus.OPEN) {
    return jsonError("This poll is currently closed.", 400);
  }

  const validOption = poll.options.some((o) => o.id === parsed.data.optionId);
  if (!validOption) {
    return jsonError("Selected option does not belong to this poll.", 400);
  }

  const existingVote = await prisma.pollVote.findUnique({
    where: {
      pollId_userId: { pollId, userId: session.user.id },
    },
  });

  if (existingVote) {
    return jsonError("You have already voted in this poll.", 409);
  }

  await prisma.pollVote.create({
    data: {
      pollId,
      optionId: parsed.data.optionId,
      userId: session.user.id,
    },
  });

  const updatedPoll = await prisma.poll.findUnique({
    where: { id: pollId },
    include: {
      options: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { votes: true } } },
      },
      _count: { select: { votes: true } },
    },
  });

  if (updatedPoll) {
    emitRealtimeEvent(`event:${updatedPoll.eventId}`, "poll:updated", updatedPoll);
  }

  return NextResponse.json({ poll: updatedPoll }, { status: 201 });
}
