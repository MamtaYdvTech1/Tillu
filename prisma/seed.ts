import { PrismaClient, RoleName, EventType, EventStatus, EventVisibility, ApprovalStatus, PollStatus, PlanDeploymentType } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import QRCode from "qrcode";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Tillu PostgreSQL database...");

  // 1. Roles
  const roleDefinitions: Array<{
    name: RoleName;
    label: string;
    description: string;
    permissions: string[];
  }> = [
    {
      name: RoleName.SUPER_ADMIN,
      label: "Super Admin",
      description: "Full platform control including users, roles, billing, and system settings.",
      permissions: ["*"],
    },
    {
      name: RoleName.ADMIN,
      label: "Admin",
      description: "Manage all events, exhibitors, sponsors, reports, blog, and inquiries.",
      permissions: ["events:*", "users:read", "exhibitors:*", "sponsors:*", "reports:*", "blog:*", "media:*", "polls:*", "pricing:*"],
    },
    {
      name: RoleName.EVENT_ORGANIZER,
      label: "Event Organizer",
      description: "Create and manage assigned events, sessions, speakers, polls, and registrations.",
      permissions: ["events:manage", "sessions:*", "speakers:*", "polls:*", "registrations:read", "reports:event"],
    },
    {
      name: RoleName.EXHIBITOR,
      label: "Exhibitor",
      description: "Manage company booth, products, brochures, leads, and visitor meetings.",
      permissions: ["booth:manage", "products:*", "brochures:*", "leads:read", "meetings:*"],
    },
    {
      name: RoleName.ATTENDEE,
      label: "Attendee",
      description: "Register for events, attend virtual venues, vote in polls, and network.",
      permissions: ["events:attend", "polls:vote", "networking:*", "profile:manage"],
    },
  ];

  const roles = new Map<RoleName, string>();
  for (const roleDef of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: {
        label: roleDef.label,
        description: roleDef.description,
        permissions: roleDef.permissions,
      },
      create: roleDef,
    });
    roles.set(roleDef.name, role.id);
  }

  // 2. Development Seed Users (read strictly from environment variables)
  if (!process.env.SEED_DEFAULT_PASSWORD && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(".env");
    } catch {
      // Ignore if .env is absent in CI
    }
  }

  const seedPassword = process.env.SEED_DEFAULT_PASSWORD?.trim();
  if (!seedPassword || seedPassword.length < 8) {
    throw new Error(
      "SEED_DEFAULT_PASSWORD environment variable (min 8 chars) is required to run prisma/seed.ts. Never hardcode passwords in source code."
    );
  }

  const superAdminEmail = (process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@tillu.co.uk").trim().toLowerCase();
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@tillu.co.uk").trim().toLowerCase();
  const organizerEmail = (process.env.SEED_ORGANIZER_EMAIL || "organizer@tillu.co.uk").trim().toLowerCase();
  const exhibitorEmail = (process.env.SEED_EXHIBITOR_EMAIL || "exhibitor@tillu.co.uk").trim().toLowerCase();
  const attendeeEmail = (process.env.SEED_ATTENDEE_EMAIL || "attendee@tillu.co.uk").trim().toLowerCase();

  const defaultPasswordHash = await bcrypt.hash(seedPassword, 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: {},
    create: {
      name: "Alex Mercer",
      email: superAdminEmail,
      passwordHash: defaultPasswordHash,
      emailVerified: new Date(),
      jobTitle: "Platform Director",
      company: "Tillu Events Ltd",
      roleId: roles.get(RoleName.SUPER_ADMIN)!,
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Hannah Patel",
      email: adminEmail,
      passwordHash: defaultPasswordHash,
      emailVerified: new Date(),
      jobTitle: "Head of Operations",
      company: "Tillu Events Ltd",
      roleId: roles.get(RoleName.ADMIN)!,
    },
  });

  const organizerUser = await prisma.user.upsert({
    where: { email: organizerEmail },
    update: {},
    create: {
      name: "Oliver Bennett",
      email: organizerEmail,
      passwordHash: defaultPasswordHash,
      emailVerified: new Date(),
      jobTitle: "Senior Event Producer",
      company: "Apex Conferences UK",
      roleId: roles.get(RoleName.EVENT_ORGANIZER)!,
    },
  });

  const exhibitorUser = await prisma.user.upsert({
    where: { email: exhibitorEmail },
    update: {},
    create: {
      name: "Priya Nair",
      email: exhibitorEmail,
      passwordHash: defaultPasswordHash,
      emailVerified: new Date(),
      jobTitle: "Partnerships Lead",
      company: "CloudScale AI",
      roleId: roles.get(RoleName.EXHIBITOR)!,
    },
  });

  const attendeeUser = await prisma.user.upsert({
    where: { email: attendeeEmail },
    update: {},
    create: {
      name: "Marcus Wright",
      email: attendeeEmail,
      passwordHash: defaultPasswordHash,
      emailVerified: new Date(),
      jobTitle: "VP of Digital Experience",
      company: "Northstar Retail",
      roleId: roles.get(RoleName.ATTENDEE)!,
    },
  });

  const attendeeTwo = await prisma.user.upsert({
    where: { email: "elena.ross@example.com" },
    update: {},
    create: {
      name: "Elena Ross",
      email: "elena.ross@example.com",
      passwordHash: defaultPasswordHash,
      emailVerified: new Date(),
      jobTitle: "Head of Marketing",
      company: "Meridian Fintech",
      roleId: roles.get(RoleName.ATTENDEE)!,
    },
  });

  // Attendee Profiles for Networking
  await prisma.attendeeProfile.upsert({
    where: { userId: attendeeUser.id },
    update: {},
    create: {
      userId: attendeeUser.id,
      headline: "Building omnichannel retail & hybrid brand experiences",
      bio: "Exploring enterprise event technology, live audience engagement, and partner ecosystems.",
      company: "Northstar Retail",
      jobTitle: "VP of Digital Experience",
      industry: "Retail & E-Commerce",
      location: "London, UK",
      interests: ["Hybrid Events", "AI Matchmaking", "Retail Tech", "Webinars"],
      networkingGoals: ["Meet SaaS Vendors", "Explore Sponsorships", "Peer Networking"],
      openToNetworking: true,
    },
  });

  await prisma.attendeeProfile.upsert({
    where: { userId: attendeeTwo.id },
    update: {},
    create: {
      userId: attendeeTwo.id,
      headline: "Fintech demand generation & global summit strategy",
      bio: "Passionate about B2B conferences, virtual trade shows, and measurable sponsor ROI.",
      company: "Meridian Fintech",
      jobTitle: "Head of Marketing",
      industry: "Financial Technology",
      location: "Manchester, UK",
      interests: ["Virtual Trade Shows", "Lead Capture", "Fintech", "Demand Gen"],
      networkingGoals: ["Find Keynote Speakers", "Connect with Organizers"],
      openToNetworking: true,
    },
  });

  await prisma.attendeeProfile.upsert({
    where: { userId: exhibitorUser.id },
    update: {},
    create: {
      userId: exhibitorUser.id,
      headline: "Cloud infrastructure & real-time event analytics",
      bio: "Representing CloudScale AI at global hybrid expos and virtual summits.",
      company: "CloudScale AI",
      jobTitle: "Partnerships Lead",
      industry: "Enterprise Software",
      location: "Southampton, UK",
      interests: ["Virtual Booths", "Enterprise SaaS", "AI Analytics"],
      networkingGoals: ["Demo Products", "Book 1-to-1 Meetings"],
      openToNetworking: true,
    },
  });

  // 3. Event Categories
  const categoryData = [
    { name: "Tradeshows & Conferences", slug: "tradeshows-conferences", description: "Large-scale multi-track summits and industry exhibitions." },
    { name: "Education & Campus", slug: "education", description: "University open days, academic symposiums, and student orientation." },
    { name: "Recruitment & HR", slug: "recruitment", description: "Virtual career fairs, graduate hiring expos, and onboarding." },
    { name: "Internal Corporate Events", slug: "internal-events", description: "Company town halls, sales kickoffs, and global partner summits." },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoryData) {
    const saved = await prisma.eventCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categories.set(cat.slug, saved.id);
  }

  // 4. Pricing Plans (Hosted by Tillu & Self Managed)
  const pricingData = [
    {
      slug: "hosted-standard",
      name: "Standard",
      deploymentType: PlanDeploymentType.HOSTED,
      priceAmount: "99.00",
      currency: "GBP",
      billingPeriod: "per event",
      description: "Ideal for single-track webinars, workshops, and focused virtual meetups hosted on Tillu cloud.",
      features: [
        "Up to 250 registered attendees",
        "Custom branded registration & lobby",
        "Live HD webinar streaming & Q&A",
        "Live audience polls & CSV exports",
        "Email confirmations & QR check-in tickets",
      ],
      isPopular: false,
      sortOrder: 1,
    },
    {
      slug: "hosted-essential",
      name: "Essential",
      deploymentType: PlanDeploymentType.HOSTED,
      priceAmount: "199.00",
      currency: "GBP",
      billingPeriod: "per event",
      description: "Our most popular package for multi-session hybrid conferences, trade shows, and sponsor booths.",
      features: [
        "Up to 1,500 registered attendees",
        "Interactive 3D Lobby, Auditorium & Exhibit Hall",
        "Up to 15 exhibitor stands with brochure downloads",
        "AI matchmaking, 1-to-1 chat & meeting scheduler",
        "Sponsor banner placements & engagement analytics",
      ],
      isPopular: true,
      sortOrder: 2,
    },
    {
      slug: "hosted-enterprise",
      name: "Enterprise",
      deploymentType: PlanDeploymentType.HOSTED,
      priceAmount: "299.00",
      currency: "GBP",
      billingPeriod: "per event",
      description: "Full-scale hybrid & virtual festival capabilities with unlimited booths and dedicated support.",
      features: [
        "Up to 10,000+ registered attendees",
        "Custom virtual venue theming & multi-track stages",
        "Unlimited exhibitor stands & sponsor tiers",
        "1-to-1 video meetings & mobile event app access",
        "Dedicated customer success manager & SLA",
      ],
      isPopular: false,
      sortOrder: 3,
    },
    {
      slug: "self-managed-standard",
      name: "Standard",
      deploymentType: PlanDeploymentType.SELF_MANAGED,
      priceAmount: "10000.00",
      currency: "GBP",
      billingPeriod: "annual license",
      description: "Self-managed annual platform deployment for organizations running recurring regional events.",
      features: [
        "Annual license for up to 12 events/year",
        "Dedicated single-tenant cloud deployment",
        "Custom domain & white-label email templates",
        "Full REST API, webhooks & S3 storage integration",
        "Role-based access control & audit logging",
      ],
      isPopular: false,
      sortOrder: 4,
    },
    {
      slug: "self-managed-essential",
      name: "Essential",
      deploymentType: PlanDeploymentType.SELF_MANAGED,
      priceAmount: "20000.00",
      currency: "GBP",
      billingPeriod: "annual license",
      description: "Unlimited annual events with enterprise SSO, custom 3D virtual halls, and full analytics suite.",
      features: [
        "Unlimited events & attendee capacity",
        "Custom 3D virtual venue architecture packs",
        "LiveKit & Stripe enterprise connectors",
        "Advanced PDF/CSV BI reporting & lead routing",
        "Priority onboarding & technical architecture review",
      ],
      isPopular: true,
      sortOrder: 5,
    },
    {
      slug: "self-managed-enterprise",
      name: "Enterprise",
      deploymentType: PlanDeploymentType.SELF_MANAGED,
      priceAmount: "30000.00",
      currency: "GBP",
      billingPeriod: "annual license",
      description: "Global multi-brand deployment with full source/infrastructure flexibility and 24/7 engineering SLA.",
      features: [
        "Multi-workspace & global brand governance",
        "Private VPC or on-premise PostgreSQL deployment",
        "Custom mobile event app white-labeling",
        "Dedicated solutions architect & 24/7 live event support",
        "Custom SLA & security compliance package",
      ],
      isPopular: false,
      sortOrder: 6,
    },
  ];

  for (const plan of pricingData) {
    await prisma.pricingPlan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        deploymentType: plan.deploymentType,
        priceAmount: plan.priceAmount,
        description: plan.description,
        features: plan.features,
        isPopular: plan.isPopular,
        sortOrder: plan.sortOrder,
      },
      create: plan,
    });
  }

  // 5. Seed Events
  const now = new Date();
  const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const inSixteenDays = new Date(now.getTime() + 16 * 24 * 60 * 60 * 1000);
  const inOneMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const inOneMonthPlusTwo = new Date(now.getTime() + 32 * 24 * 60 * 60 * 1000);
  const liveStart = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const liveEnd = new Date(now.getTime() + 6 * 60 * 60 * 1000);

  const event1 = await prisma.event.upsert({
    where: { slug: "global-hybrid-tech-summit-2026" },
    update: {},
    create: {
      title: "Global Hybrid Tech Summit 2026",
      slug: "global-hybrid-tech-summit-2026",
      summary: "Flagship hybrid technology summit connecting 3,000+ in-person London delegates and global virtual attendees.",
      description:
        "Join enterprise leaders, product architects, and digital innovators across our London ExCeL stage and Tillu's interactive 3D virtual atrium. Experience live keynotes, interactive sponsor stands, real-time polls, and AI-assisted 1-to-1 matchmaking.",
      eventType: EventType.HYBRID,
      status: EventStatus.LIVE,
      visibility: EventVisibility.PUBLIC,
      bannerImage: "/images/solution-hybrid.jpg",
      venueName: "ExCeL London & Tillu Virtual Atrium",
      venueAddress: "One Western Gateway, Royal Victoria Dock, London E16 1XL",
      virtualLobbyTitle: "Tillu Grand Atrium — Global Tech Summit",
      capacity: 3000,
      registrationDeadline: inTwoWeeks,
      startDate: liveStart,
      endDate: liveEnd,
      timezone: "Europe/London",
      ticketPrice: "0.00",
      currency: "GBP",
      customFields: [
        { key: "dietary", label: "In-person Dietary Preference", type: "text", required: false },
        { key: "trackInterest", label: "Primary Track Interest", type: "select", options: ["AI & Cloud", "Event Engagement", "Product Strategy"], required: true },
      ],
      organizerId: organizerUser.id,
      categoryId: categories.get("tradeshows-conferences"),
    },
  });

  await prisma.event.upsert({
    where: { slug: "uk-virtual-career-expo-2026" },
    update: {},
    create: {
      title: "UK Virtual Graduate & Tech Career Expo",
      slug: "uk-virtual-career-expo-2026",
      summary: "Connect directly with 40+ top UK employers through live 1-to-1 video interviews and digital exhibitor booths.",
      description:
        "Designed for HR teams, university talent programs, and ambitious candidates. Explore interactive company booths, download role brochures, attend CV clinics in the auditorium, and schedule instant video interviews.",
      eventType: EventType.VIRTUAL,
      status: EventStatus.REGISTRATION_OPEN,
      visibility: EventVisibility.PUBLIC,
      bannerImage: "/images/solution-virtual.jpg",
      venueName: "Tillu Virtual Career Campus",
      virtualLobbyTitle: "Career Expo Welcome Lobby",
      capacity: 5000,
      registrationDeadline: inTwoWeeks,
      startDate: inTwoWeeks,
      endDate: inSixteenDays,
      timezone: "Europe/London",
      ticketPrice: "0.00",
      currency: "GBP",
      customFields: [
        { key: "roleLevel", label: "Experience Level", type: "select", options: ["Graduate", "Mid-Level", "Senior / Lead"], required: true },
      ],
      organizerId: organizerUser.id,
      categoryId: categories.get("recruitment"),
    },
  });

  await prisma.event.upsert({
    where: { slug: "european-retail-innovation-forum" },
    update: {},
    create: {
      title: "European Retail Innovation Forum",
      slug: "european-retail-innovation-forum",
      summary: "Executive in-person conference in Southampton with mobile event app check-in and live interactive polling.",
      description:
        "An intimate, high-impact executive forum bringing retail leaders together for keynote panels, roundtable workshops, and curated sponsor networking.",
      eventType: EventType.IN_PERSON,
      status: EventStatus.PUBLISHED,
      visibility: EventVisibility.PUBLIC,
      bannerImage: "/images/solution-inperson.jpg",
      venueName: "Southampton Harbour Conference Centre",
      venueAddress: "Ocean Village, Southampton SO14 3QT",
      capacity: 450,
      registrationDeadline: inOneMonth,
      startDate: inOneMonth,
      endDate: inOneMonthPlusTwo,
      timezone: "Europe/London",
      ticketPrice: "99.00",
      currency: "GBP",
      customFields: [],
      organizerId: adminUser.id,
      categoryId: categories.get("tradeshows-conferences"),
    },
  });

  // 6. Speakers & Sessions for Event 1
  const existingSpeakers = await prisma.speaker.count({ where: { eventId: event1.id } });
  if (existingSpeakers === 0) {
    const sp1 = await prisma.speaker.create({
      data: {
        eventId: event1.id,
        name: "Dr. Sophia Vance",
        title: "Chief AI Architect",
        company: "CloudScale AI",
        bio: "Leads distributed real-time inference systems powering global hybrid event platforms.",
        avatarUrl: "/images/avatar-1.svg",
      },
    });
    const sp2 = await prisma.speaker.create({
      data: {
        eventId: event1.id,
        name: "Liam Gallagher-Davies",
        title: "VP of Experiential Marketing",
        company: "Apex Conferences UK",
        bio: "15+ years producing award-winning hybrid exhibitions across Europe and North America.",
        avatarUrl: "/images/avatar-2.svg",
      },
    });

    const session1 = await prisma.eventSession.create({
      data: {
        eventId: event1.id,
        title: "Opening Keynote: Designing Frictionless Hybrid Venues",
        description: "How leading organizers unify physical stages and immersive 3D virtual auditoriums without doubling production overhead.",
        track: "Main Stage",
        roomName: "Auditorium A",
        startTime: liveStart,
        endTime: liveEnd,
        streamProvider: "LIVEKIT",
        streamRoomId: "tillu-keynote-main-stage",
        isLive: true,
        maxAttendees: 2000,
      },
    });

    await prisma.eventSessionSpeaker.create({
      data: { sessionId: session1.id, speakerId: sp1.id },
    });
    await prisma.eventSessionSpeaker.create({
      data: { sessionId: session1.id, speakerId: sp2.id },
    });

    const session2 = await prisma.eventSession.create({
      data: {
        eventId: event1.id,
        title: "Sponsor ROI & Lead Capture in Virtual Exhibit Halls",
        description: "Practical playbook for turning booth visits, brochure downloads, and 1-to-1 meetings into qualified pipeline.",
        track: "Exhibitor Growth",
        roomName: "Studio B",
        startTime: new Date(now.getTime() + 2 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 3 * 60 * 60 * 1000),
        streamProvider: "LIVEKIT",
        streamRoomId: "tillu-exhibitor-growth",
        isLive: false,
        maxAttendees: 800,
      },
    });

    await prisma.eventSessionSpeaker.create({
      data: { sessionId: session2.id, speakerId: sp2.id },
    });

    // Live Poll for Event 1
    const poll = await prisma.poll.create({
      data: {
        eventId: event1.id,
        sessionId: session1.id,
        question: "Which engagement feature drives the highest attendee retention at your events?",
        status: PollStatus.OPEN,
        options: {
          create: [
            { text: "Interactive 3D Virtual Venues & Booths", sortOrder: 1 },
            { text: "AI Matchmaking & 1-to-1 Video Meetings", sortOrder: 2 },
            { text: "Live Webinars, Q&A & Real-Time Polling", sortOrder: 3 },
            { text: "Unified Mobile Event App for Check-in", sortOrder: 4 },
          ],
        },
      },
      include: { options: true },
    });

    if (poll.options[0]) {
      await prisma.pollVote.create({
        data: { pollId: poll.id, optionId: poll.options[0].id, userId: attendeeTwo.id },
      });
    }

    // Session Question
    await prisma.sessionQuestion.create({
      data: {
        sessionId: session1.id,
        userId: attendeeTwo.id,
        question: "How does Tillu synchronize live poll results between in-person mobile app users and virtual auditorium attendees?",
        upvotes: 7,
      },
    });
  }

  // 7. Exhibitor & Booth & Sponsorship Package for Event 1
  const existingExhibitors = await prisma.exhibitor.count({ where: { eventId: event1.id } });
  if (existingExhibitors === 0) {
    const exhibitor = await prisma.exhibitor.create({
      data: {
        eventId: event1.id,
        userId: exhibitorUser.id,
        companyName: "CloudScale AI",
        tagline: "Real-Time Intelligence for Global Events",
        description:
          "CloudScale AI delivers low-latency analytics, live translation, and automated lead scoring for hybrid exhibitions and virtual trade shows.",
        logoUrl: "/logos/tillu-logo.svg",
        bannerUrl: "/images/venue-stand.jpg",
        websiteUrl: "https://tillu.co.uk",
        contactEmail: exhibitorEmail,
        industry: "Enterprise AI",
        status: ApprovalStatus.APPROVED,
        booth: {
          create: {
            boothNumber: "Hall A - Stand 101",
            themeColor: "#351064",
            backdropUrl: "/images/venue-stand.jpg",
            welcomeNote: "Welcome to the CloudScale AI Stand! Download our architecture guide or book a 1-to-1 live product walkthrough.",
            chatEnabled: true,
          },
        },
        products: {
          create: [
            {
              name: "LiveStream Insights Engine",
              description: "Real-time audience sentiment and engagement telemetry across concurrent keynote streams.",
            },
            {
              name: "Smart Lead Router",
              description: "Instant CRM sync whenever a visitor downloads a brochure or requests a booth meeting.",
            },
          ],
        },
        brochures: {
          create: [
            {
              title: "2026 Enterprise Hybrid Event Architecture Guide (PDF)",
              fileUrl: "/api/brochures/sample-guide",
              fileSize: 1420000,
              downloadCount: 24,
            },
          ],
        },
      },
    });

    await prisma.exhibitor.create({
      data: {
        eventId: event1.id,
        companyName: "Aurora AV & Stagecraft",
        tagline: "Broadcast-Grade Hybrid Production",
        description: "End-to-end stage lighting, multi-camera switching, and virtual studio integration for international conferences.",
        bannerUrl: "/images/hero-venue.jpg",
        websiteUrl: "https://tillu.co.uk",
        contactEmail: "hello@tillu.co.uk",
        industry: "Event Production",
        status: ApprovalStatus.APPROVED,
        booth: {
          create: {
            boothNumber: "Hall A - Stand 104",
            themeColor: "#20043E",
            backdropUrl: "/images/venue-exhibit.jpg",
            welcomeNote: "Explore our turnkey hybrid stage kits and broadcast workflows.",
          },
        },
      },
    });

    const goldPkg = await prisma.sponsorshipPackage.create({
      data: {
        eventId: event1.id,
        name: "Headline Platinum Sponsor",
        tier: "Platinum",
        price: "4500.00",
        benefits: ["Main Lobby Banner Placement", "Keynote Stage Branding", "Unlimited Lead Exports", "5 VIP Passes"],
        maxSlots: 3,
      },
    });

    await prisma.sponsor.create({
      data: {
        eventId: event1.id,
        packageId: goldPkg.id,
        companyName: "Meridian Fintech Group",
        logoUrl: "/logos/tillu-logo.svg",
        bannerUrl: "/images/feature-sponsorships.jpg",
        websiteUrl: "https://tillu.co.uk",
        placement: "Lobby Hero Banner",
        impressions: 1840,
        clicks: 215,
        status: ApprovalStatus.APPROVED,
      },
    });

    await prisma.boothVisit.create({
      data: {
        exhibitorId: exhibitor.id,
        userId: attendeeUser.id,
        action: "VISIT",
      },
    });
  }

  // 8. Attendee Registration + QR Ticket for attendeeUser
  const regCode = "TIL-2026-1001";
  const existingReg = await prisma.eventRegistration.findUnique({
    where: { eventId_userId: { eventId: event1.id, userId: attendeeUser.id } },
  });
  if (!existingReg) {
    const qrPayload = JSON.stringify({
      code: regCode,
      eventId: event1.id,
      userId: attendeeUser.id,
    });
    const qrDataUrl = await QRCode.toDataURL(qrPayload);

    const reg = await prisma.eventRegistration.create({
      data: {
        registrationCode: regCode,
        eventId: event1.id,
        userId: attendeeUser.id,
        ticketType: "VIP Hybrid Pass",
        attendanceMode: EventType.HYBRID,
        customResponses: { trackInterest: "AI & Cloud" },
      },
    });

    await prisma.ticket.create({
      data: {
        ticketNumber: "TKT-2026-1001",
        qrPayload,
        qrDataUrl,
        registrationId: reg.id,
        eventId: event1.id,
      },
    });
  }

  // 9. Sample Networking Connection, Message & Notification
  await prisma.connection.upsert({
    where: {
      requesterId_addresseeId: { requesterId: attendeeTwo.id, addresseeId: attendeeUser.id },
    },
    update: {},
    create: {
      requesterId: attendeeTwo.id,
      addresseeId: attendeeUser.id,
      status: "ACCEPTED",
      message: "Looking forward to connecting during the Hybrid Tech Summit!",
    },
  });

  const existingMsgs = await prisma.message.count({ where: { senderId: attendeeTwo.id, recipientId: attendeeUser.id } });
  if (existingMsgs === 0) {
    await prisma.message.create({
      data: {
        eventId: event1.id,
        senderId: attendeeTwo.id,
        recipientId: attendeeUser.id,
        body: "Hi Marcus! Are you attending the Opening Keynote in the virtual auditorium or on-site at ExCeL?",
      },
    });
  }

  const existingNotif = await prisma.notification.count({ where: { userId: attendeeUser.id } });
  if (existingNotif === 0) {
    await prisma.notification.create({
      data: {
        userId: attendeeUser.id,
        type: "EVENT",
        title: "Welcome to Global Hybrid Tech Summit 2026",
        body: "Your QR ticket is ready and the Opening Keynote is now live in the Auditorium.",
        linkUrl: `/events/${event1.slug}/venue`,
      },
    });
  }

  // 10. Blog Posts
  const blogPosts = [
    {
      title: "How to Design Hybrid Events That Delight Both In-Person and Virtual Audiences",
      slug: "design-hybrid-events-for-both-audiences",
      excerpt: "Discover practical architectural patterns for unifying physical stages, 3D virtual lobbies, and live Q&A into one cohesive attendee journey.",
      content:
        "Modern event organizers no longer treat virtual audiences as passive stream viewers. With synchronized agendas, interactive lobbies, and cross-channel matchmaking, hybrid events turn every attendee into an active participant.\n\nStart by designing shared touchpoints: live polling that merges room and remote votes in real time, digital exhibitor stands accessible from both mobile apps and 3D halls, and 1-to-1 meeting schedulers that bridge time zones effortlessly.",
      coverImage: "/images/solution-hybrid.jpg",
      category: "Hybrid Strategy",
      authorId: superAdmin.id,
      publishedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Maximizing Sponsor ROI in Interactive Virtual Exhibit Halls",
      slug: "maximizing-sponsor-roi-virtual-exhibit-halls",
      excerpt: "Learn how customizable 3D booths, instant brochure downloads, and verified booth analytics help sponsors prove pipeline impact.",
      content:
        "Sponsors invest in events to start high-intent conversations. By equipping exhibitors with branded stands, downloadable product literature, and real-time lead capture alerts, organizers deliver measurable ROI long after the closing keynote.",
      coverImage: "/images/feature-sponsorships.jpg",
      category: "Sponsorships",
      authorId: adminUser.id,
      publishedAt: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
    },
    {
      title: "The 2026 Guide to University Open Days & Virtual Career Fairs",
      slug: "guide-to-virtual-career-fairs-and-education-expos",
      excerpt: "From campus walkthrough lobbies to 1-to-1 recruiter video interviews, explore how education and HR teams scale global reach.",
      content:
        "Education institutions and enterprise talent teams rely on virtual venues to reach candidates and prospective students worldwide without travel barriers. Structured exhibitor halls, live department Q&A rooms, and instant video interviews turn online fairs into high-conversion experiences.",
      coverImage: "/images/feature-networking.jpg",
      category: "Education & HR",
      authorId: organizerUser.id,
      publishedAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  // 11. Sample Newsletter & Demo & Audit entries
  await prisma.newsletterSubscriber.upsert({
    where: { email: "events.team@example.com" },
    update: {},
    create: {
      email: "events.team@example.com",
      status: "ACTIVE",
      unsubscribeToken: crypto.randomUUID(),
    },
  });

  const existingDemo = await prisma.demoRequest.count();
  if (existingDemo === 0) {
    await prisma.demoRequest.create({
      data: {
        name: "Claire Henderson",
        email: "claire.henderson@example.com",
        company: "Britannia Trade Expos",
        phone: "+44 20 7946 0192",
        eventType: "Hybrid",
        expectedSize: "1,000 - 5,000 attendees",
        preferredDate: "Next Tuesday 10:00 GMT",
        message: "Interested in Hosted Essential and custom 3D exhibit hall branding for our autumn trade show.",
        status: "NEW",
      },
    });
  }

  // 12. Platform Settings
  await prisma.platformSetting.upsert({
    where: { key: "site_config" },
    update: {},
    create: {
      key: "site_config",
      value: {
        brandName: "Tillu",
        supportEmail: "hello@tillu.co.uk",
        supportPhone: "+44 (0) 23 8097 0305",
        ukHeadquarters: "Cumberland House, Grosvenor Square, Southampton, SO15 2BG",
        ukSecondaryOffice: "Slington House, Basingstoke, RG24 8PH",
        indiaOffice: "Row House 20, Old Golden Nest, Phase-III, Mira Bhayandar Road, Bhayandar-East, Thane 401105, Maharashtra",
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: superAdmin.id,
      action: "DATABASE_SEEDED",
      entityType: "System",
      details: { note: "Initial development seed data populated" },
    },
  });

  console.log("Tillu seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
