import { AccessToken } from "livekit-server-sdk";

export function isLiveKitConfigured(): boolean {
  return Boolean(
    process.env.LIVEKIT_API_KEY?.trim() &&
      process.env.LIVEKIT_API_SECRET?.trim() &&
      process.env.NEXT_PUBLIC_LIVEKIT_URL?.trim()
  );
}

export function getLiveKitStatus() {
  return {
    configured: isLiveKitConfigured(),
    wsUrl: process.env.NEXT_PUBLIC_LIVEKIT_URL?.trim() || null,
    requiredEnvVars: [
      "LIVEKIT_API_KEY",
      "LIVEKIT_API_SECRET",
      "NEXT_PUBLIC_LIVEKIT_URL",
    ],
  };
}

export async function createLiveKitRoomToken(params: {
  roomName: string;
  participantIdentity: string;
  participantName: string;
  canPublish: boolean;
}) {
  if (!isLiveKitConfigured()) {
    return {
      configured: false as const,
      token: null,
      wsUrl: null,
      reason:
        "LiveKit streaming is not configured. Set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and NEXT_PUBLIC_LIVEKIT_URL.",
    };
  }

  const at = new AccessToken(
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!,
    {
      identity: params.participantIdentity,
      name: params.participantName,
      ttl: "2h",
    }
  );

  at.addGrant({
    roomJoin: true,
    room: params.roomName,
    canPublish: params.canPublish,
    canSubscribe: true,
    canPublishData: true,
  });

  const token = await at.toJwt();
  return {
    configured: true as const,
    token,
    wsUrl: process.env.NEXT_PUBLIC_LIVEKIT_URL!,
  };
}
