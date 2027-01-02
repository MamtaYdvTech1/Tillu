import { NextRequest, NextResponse } from "next/server";
import { PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { csvCell, isAdminRole } from "@/lib/auth/permissions";
import { jsonError } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status")?.trim().toUpperCase() || "";
  const format = searchParams.get("format") || "json";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10) || 20));

  const paymentWhere =
    statusFilter && statusFilter in PaymentStatus
      ? { status: statusFilter as PaymentStatus }
      : {};

  if (format === "csv") {
    const allPayments = await prisma.payment.findMany({
      where: paymentWhere,
      orderBy: { createdAt: "desc" },
      take: 2000,
      include: {
        user: { select: { name: true, email: true } },
        invoice: { select: { invoiceNumber: true, status: true } },
      },
    });
    const rows = [
      ["ID", "Customer", "Email", "Amount", "Currency", "Status", "Provider", "Invoice", "Date"],
      ...allPayments.map((p) => [
        p.id,
        p.user.name,
        p.user.email,
        p.amount.toString(),
        p.currency,
        p.status,
        p.provider,
        p.invoice?.invoiceNumber || "",
        p.createdAt.toISOString(),
      ]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tillu-transactions.csv"',
      },
    });
  }

  const [
    payments,
    totalPayments,
    succeededAgg,
    pendingAgg,
    failedAgg,
    refundedAgg,
    subscriptions,
    invoices,
    plans,
  ] = await Promise.all([
    prisma.payment.findMany({
      where: paymentWhere,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, name: true, email: true } },
        subscription: { include: { plan: { select: { name: true, deploymentType: true } } } },
        invoice: true,
      },
    }),
    prisma.payment.count({ where: paymentWhere }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: { _all: true },
      where: { status: PaymentStatus.SUCCEEDED },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: { _all: true },
      where: { status: PaymentStatus.PENDING },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: { _all: true },
      where: { status: PaymentStatus.FAILED },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: { _all: true },
      where: { status: PaymentStatus.REFUNDED },
    }),
    prisma.subscription.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        user: { select: { name: true, email: true } },
        plan: { select: { name: true, deploymentType: true, priceAmount: true, currency: true } },
      },
    }),
    prisma.invoice.findMany({
      orderBy: { issuedAt: "desc" },
      take: 25,
      include: {
        subscription: {
          include: {
            user: { select: { name: true, email: true } },
            plan: { select: { name: true } },
          },
        },
      },
    }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({
    summary: {
      revenueTotal: Number(succeededAgg._sum.amount ?? 0),
      succeededCount: succeededAgg._count._all,
      pendingTotal: Number(pendingAgg._sum.amount ?? 0),
      pendingCount: pendingAgg._count._all,
      failedTotal: Number(failedAgg._sum.amount ?? 0),
      failedCount: failedAgg._count._all,
      refundedTotal: Number(refundedAgg._sum.amount ?? 0),
      refundedCount: refundedAgg._count._all,
    },
    payments,
    totalPayments,
    page,
    totalPages: Math.max(1, Math.ceil(totalPayments / limit)),
    subscriptions,
    invoices,
    plans,
  });
}
