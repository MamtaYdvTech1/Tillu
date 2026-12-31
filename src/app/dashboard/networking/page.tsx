import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardNetworkingPage() {
  const [connections, meetings] = await Promise.all([
    prisma.connection.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        requester: { select: { name: true, email: true } },
        addressee: { select: { name: true, email: true } },
      },
      take: 30,
    }),
    prisma.meeting.findMany({
      orderBy: { scheduledAt: "desc" },
      include: {
        requester: { select: { name: true } },
        recipient: { select: { name: true } },
        event: { select: { title: true } },
      },
      take: 30,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#20043E]">
          Networking &amp; 1-to-1 Meetings
        </h1>
        <p className="text-sm text-[#5B5866]">
          Live overview of attendee matchmaking connections and scheduled video meetings.
        </p>
      </div>

      <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
        <h2 className="font-heading text-lg font-bold text-[#20043E]">Connections</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="py-3 pr-4">Requester</th>
                <th scope="col" className="py-3 pr-4">Recipient</th>
                <th scope="col" className="py-3 pr-4">Status</th>
                <th scope="col" className="py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {connections.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-medium">{c.requester.name}</td>
                  <td className="py-3 pr-4 font-medium">{c.addressee.name}</td>
                  <td className="py-3 pr-4">
                    <Badge variant={c.status === "ACCEPTED" ? "green" : "yellow"}>{c.status}</Badge>
                  </td>
                  <td className="py-3 text-[#5B5866]">{formatDateTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
        <h2 className="font-heading text-lg font-bold text-[#20043E]">Scheduled Meetings</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="py-3 pr-4">Title</th>
                <th scope="col" className="py-3 pr-4">Participants</th>
                <th scope="col" className="py-3 pr-4">Scheduled</th>
                <th scope="col" className="py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {meetings.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 pr-4 font-semibold text-[#20043E]">{m.title}</td>
                  <td className="py-3 pr-4">{m.requester.name} ↔ {m.recipient.name}</td>
                  <td className="py-3 pr-4 text-[#5B5866]">{formatDateTime(m.scheduledAt)}</td>
                  <td className="py-3"><Badge>{m.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
