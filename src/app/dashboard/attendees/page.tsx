import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function DashboardAttendeesPage() {
  const attendees = await prisma.user.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      role: true,
      attendeeProfile: true,
      _count: { select: { registrations: true, connections: true } } as never,
    },
  });

  const regCounts = await prisma.eventRegistration.groupBy({
    by: ["userId"],
    _count: { _all: true },
  });
  const regMap = new Map(regCounts.map((r) => [r.userId, r._count._all]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#20043E]">
          Attendees &amp; Profiles
        </h1>
        <p className="text-sm text-[#5B5866]">
          Directory of registered attendees, networking preferences, and event participation counts.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
              <th scope="col" className="px-5 py-3.5">Attendee</th>
              <th scope="col" className="px-4 py-3.5">Company / Role</th>
              <th scope="col" className="px-4 py-3.5">Interests</th>
              <th scope="col" className="px-4 py-3.5">Networking</th>
              <th scope="col" className="px-4 py-3.5">Registrations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEBF5]">
            {attendees.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#20043E]">{u.name}</p>
                  <p className="text-xs text-[#5B5866]">{u.email}</p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="text-[#20043E]">{u.company || "—"}</p>
                  <p className="text-xs text-[#5B5866]">{u.jobTitle || u.role.label}</p>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1">
                    {(u.attendeeProfile?.interests || []).slice(0, 3).map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={u.attendeeProfile?.openToNetworking ? "green" : "gray"}>
                    {u.attendeeProfile?.openToNetworking ? "Opted In" : "Private"}
                  </Badge>
                </td>
                <td className="px-4 py-3.5 font-semibold text-[#351064]">
                  {regMap.get(u.id) ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
