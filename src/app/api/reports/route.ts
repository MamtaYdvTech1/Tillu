import { NextRequest, NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents } from "@/lib/auth/permissions";
import { jsonError } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId") || undefined;
  const format = searchParams.get("format") || "json";
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const dateFilter =
    fromParam || toParam
      ? {
          createdAt: {
            ...(fromParam ? { gte: new Date(fromParam) } : {}),
            ...(toParam ? { lte: new Date(toParam) } : {}),
          },
        }
      : {};

  const [
    totalEvents,
    registrationsCount,
    checkedInCount,
    sessionAttendanceCount,
    pollVotesCount,
    boothVisitsCount,
    brochureDownloadsAgg,
    meetingsCount,
    connectionsCount,
    messagesCount,
    revenueAgg,
    refundsAgg,
    eventsBreakdown,
  ] = await Promise.all([
    prisma.event.count({ where: { deletedAt: null, ...(eventId ? { id: eventId } : {}) } }),
    prisma.eventRegistration.count({ where: { ...(eventId ? { eventId } : {}), ...dateFilter } }),
    prisma.eventRegistration.count({
      where: { status: "CHECKED_IN", ...(eventId ? { eventId } : {}), ...dateFilter },
    }),
    prisma.sessionAttendance.count({
      where: eventId ? { session: { eventId } } : undefined,
    }),
    prisma.pollVote.count({
      where: eventId ? { poll: { eventId } } : undefined,
    }),
    prisma.boothVisit.count({
      where: eventId ? { exhibitor: { eventId } } : undefined,
    }),
    prisma.exhibitorBrochure.aggregate({
      _sum: { downloadCount: true },
      where: eventId ? { exhibitor: { eventId } } : undefined,
    }),
    prisma.meeting.count({ where: { ...(eventId ? { eventId } : {}), ...dateFilter } }),
    prisma.connection.count({ where: dateFilter }),
    prisma.message.count({ where: { ...(eventId ? { eventId } : {}), ...dateFilter } }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: PaymentStatus.SUCCEEDED, ...dateFilter },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: PaymentStatus.REFUNDED, ...dateFilter },
    }),
    prisma.event.findMany({
      where: { deletedAt: null, ...(eventId ? { id: eventId } : {}) },
      orderBy: { startDate: "asc" },
      select: {
        id: true,
        title: true,
        eventType: true,
        status: true,
        capacity: true,
        _count: {
          select: {
            registrations: true,
            sessions: true,
            exhibitors: true,
            polls: true,
          },
        },
      },
    }),
  ]);

  const summary = {
    totalEvents,
    registrationsCount,
    checkedInCount,
    sessionAttendanceCount,
    pollVotesCount,
    boothVisitsCount,
    brochureDownloads: brochureDownloadsAgg._sum.downloadCount ?? 0,
    meetingsCount,
    connectionsCount,
    messagesCount,
    revenueTotal: Number(revenueAgg._sum.amount ?? 0),
    refundsTotal: Number(refundsAgg._sum.amount ?? 0),
    eventsBreakdown,
  };

  if (format === "csv") {
    const rows = [
      ["Metric", "Value"],
      ["Total Events", String(summary.totalEvents)],
      ["Total Registrations", String(summary.registrationsCount)],
      ["Checked-In Attendees", String(summary.checkedInCount)],
      ["Session Participations", String(summary.sessionAttendanceCount)],
      ["Live Poll Votes", String(summary.pollVotesCount)],
      ["Exhibitor Booth Visits", String(summary.boothVisitsCount)],
      ["Brochure Downloads", String(summary.brochureDownloads)],
      ["1-to-1 Meetings", String(summary.meetingsCount)],
      ["Networking Connections", String(summary.connectionsCount)],
      ["Messages Sent", String(summary.messagesCount)],
      ["Verified Revenue (GBP)", summary.revenueTotal.toFixed(2)],
      ["Refunds (GBP)", summary.refundsTotal.toFixed(2)],
      [],
      ["Event Title", "Type", "Status", "Registrations", "Capacity", "Sessions", "Exhibitors", "Polls"],
      ...summary.eventsBreakdown.map((ev) => [
        `"${ev.title.replace(/"/g, '""')}"`,
        ev.eventType,
        ev.status,
        String(ev._count.registrations),
        String(ev.capacity),
        String(ev._count.sessions),
        String(ev._count.exhibitors),
        String(ev._count.polls),
      ]),
    ];

    const csv = rows.map((r) => r.join(",")).join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tillu-analytics-report.csv"`,
      },
    });
  }

  if (format === "pdf") {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(53, 16, 100);
    doc.text("Tillu Event Management Analytics Report", 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(90, 90, 90);
    doc.text(`Generated: ${new Date().toISOString()}`, 14, 28);

    let y = 40;
    const metrics: Array<[string, string | number]> = [
      ["Total Events", summary.totalEvents],
      ["Total Registrations", summary.registrationsCount],
      ["Checked-In Attendees", summary.checkedInCount],
      ["Session Participations", summary.sessionAttendanceCount],
      ["Live Poll Votes", summary.pollVotesCount],
      ["Exhibitor Booth Visits", summary.boothVisitsCount],
      ["Brochure Downloads", summary.brochureDownloads],
      ["1-to-1 Meetings", summary.meetingsCount],
      ["Networking Connections", summary.connectionsCount],
      ["Messages Sent", summary.messagesCount],
      ["Verified Revenue (GBP)", `£${summary.revenueTotal.toFixed(2)}`],
    ];

    doc.setFontSize(11);
    doc.setTextColor(23, 23, 23);
    for (const [label, value] of metrics) {
      doc.text(`${label}: ${value}`, 14, y);
      y += 8;
    }

    y += 6;
    doc.setFontSize(13);
    doc.setTextColor(53, 16, 100);
    doc.text("Events Breakdown", 14, y);
    y += 8;
    doc.setFontSize(10);
    doc.setTextColor(23, 23, 23);
    for (const ev of summary.eventsBreakdown) {
      doc.text(
        `• ${ev.title} (${ev.eventType} / ${ev.status}) — ${ev._count.registrations}/${ev.capacity} regs`,
        14,
        y
      );
      y += 7;
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    }

    const pdfBytes = Buffer.from(doc.output("arraybuffer"));
    return new NextResponse(pdfBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="tillu-analytics-report.pdf"`,
      },
    });
  }

  return NextResponse.json({ summary });
}
