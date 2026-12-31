import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";

export async function GET() {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.setTextColor(53, 16, 100);
  doc.text("Tillu & CloudScale AI", 14, 24);
  doc.setFontSize(14);
  doc.text("2026 Enterprise Hybrid Event Architecture Guide", 14, 34);
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text(
    [
      "This brochure was downloaded from an interactive Tillu Virtual Single Stand.",
      "",
      "Key Capabilities Included:",
      "• Unified Physical & Virtual Registration + QR Ticketing",
      "• 3D Interactive Lobby, Exhibit Hall, Auditorium & Networking Lounge",
      "• LiveKit Webinars, Real-Time WebSocket Polls & Q&A",
      "• Exhibitor Lead Capture, Meeting Scheduling & Sponsor Analytics",
    ],
    14,
    50
  );

  const bytes = Buffer.from(doc.output("arraybuffer"));
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="tillu-hybrid-event-guide.pdf"',
    },
  });
}
