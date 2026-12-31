export const SITE_CONFIG = {
  name: "Tillu",
  tagline: "The Hybrid, In-Person & Virtual Event Platform All Event Organizers Love",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  email: "hello@tillu.co.uk",
  phone: "+44 (0) 23 8097 0305",
  addresses: [
    {
      label: "UK Headquarters",
      line: "Cumberland House, Grosvenor Square, Southampton, SO15 2BG",
    },
    {
      label: "UK Regional Office",
      line: "Slington House, Basingstoke, RG24 8PH",
    },
    {
      label: "India Engineering Hub",
      line: "Row House 20, Old Golden Nest, Phase-III, Mira Bhayandar Road, Bhayandar-East, Thane 401105",
    },
  ],
  socials: [
    { name: "LinkedIn", href: "https://www.linkedin.com" },
    { name: "Twitter", href: "https://x.com" },
    { name: "Facebook", href: "https://www.facebook.com" },
    { name: "Instagram", href: "https://www.instagram.com" },
    { name: "YouTube", href: "https://www.youtube.com" },
  ],
} as const;

export const REQUEST_DEMO_URL = "https://digitalageexpo.com/free-ticket";

export const MAIN_NAV = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About Us", href: "/about-us" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export const EVENT_TYPE_CARDS = [
  {
    title: "Hybrid Events",
    slug: "/solutions/hybrid-events",
    image: "/images/solution-hybrid.jpg",
    description:
      "Introducing Tillu Mobile Event App and Hybrid Event Platform: Elevating Engagement for Both In-Person and Virtual Participants",
  },
  {
    title: "In-Person Events",
    slug: "/solutions/in-person-events",
    image: "/images/solution-inperson.webp",
    description:
      "Elevate the management of your physical events and create exceptional attendee experiences with the cutting-edge Tillu In-Person Events Technology.",
  },
  {
    title: "Virtual Events",
    slug: "/solutions/virtual-events",
    image: "/images/solution-virtual.webp",
    description:
      "Experience a wealth of features, full project support, and global outreach for diverse online events with the industry's leading virtual event pioneer.",
  },
] as const;

export const FEATURE_CAROUSEL_ITEMS = [
  {
    id: "virtual-environment",
    badge: "3D Immersive Venues",
    title: "Virtual Environment",
    image: "/images/slider-virtual-environment.jpg",
    description:
      "Transport your event audience to a virtual venue, offering an immersive experience that replicates the physical setting.",
    href: "/features#virtual-environment",
  },
  {
    id: "networking-matchmaking",
    badge: "Smart Connections",
    title: "Networking & Matchmaking",
    image: "/images/slider-networking.png",
    description:
      "Act as a networking matchmaker, enabling attendees to broaden connections through impactful features.",
    href: "/features#networking",
  },
  {
    id: "event-sponsorships",
    badge: "Sponsor Monetization",
    title: "Event Sponsorships",
    image: "/images/slider-sponsorships.png",
    description:
      "Provide event partners with exposure through our customizable sponsorship features, maximizing visibility opportunities.",
    href: "/features#sponsorships",
  },
  {
    id: "webinar",
    badge: "HD Broadcasting",
    title: "Webinar",
    image: "/images/slider-webinar.jpg",
    description:
      "Deliver crystal-clear live broadcasts with interactive Q&A, real-time polling, speaker spotlights, and attendance tracking.",
    href: "/features#webinars",
  },
] as const;

export const VENUE_TABS = [
  {
    id: "lobby",
    label: "Lobby",
    title: "Interactive Welcome Lobby",
    description:
      "Greet guests with branded welcome signage, live helpdesk navigation, sponsor showcases, and one-click access to every hall and stage.",
    image: "/images/venue-lobby-preview.png",
  },
  {
    id: "exhibit-hall",
    label: "Exhibit Hall",
    title: "Expansive Exhibit Hall",
    description:
      "Walk aisles of customizable 3D exhibitor booths organized by category, enabling instant booth discovery and live product showcases.",
    image: "/images/venue-exhibit-preview.png",
  },
  {
    id: "auditorium",
    label: "Auditorium",
    title: "Broadcast Auditorium",
    description:
      "Stream keynotes and multi-track sessions with synchronized live Q&A, real-time polls, speaker bios, and session feedback.",
    image: "/images/venue-auditorium-preview.png",
  },
  {
    id: "single-stand",
    label: "Single Stand",
    title: "Interactive Single Stand",
    description:
      "Give exhibitors dedicated digital booths with product catalogs, downloadable brochures, intro videos, and instant 1-to-1 meeting booking.",
    image: "/images/venue-stand-preview.png",
  },
  {
    id: "networking",
    label: "Networking",
    title: "Networking & Matchmaking Lounge",
    description:
      "Connect attendees by shared industry and interests for private chat threads, connection requests, and scheduled 1-to-1 video calls.",
    image: "/images/venue-networking-preview.png",
  },
] as const;

export const INDUSTRY_CATEGORIES = [
  {
    id: "tradeshows-conferences",
    title: "Tradeshows & Conferences",
    description:
      "Connect global industry peers, share ideas and foster meaningful conversations.",
    href: "/solutions/trade-shows",
  },
  {
    id: "education",
    title: "Education",
    description:
      "Engage, delight and educate your global audience with virtual university events.",
    href: "/solutions/education",
  },
  {
    id: "recruitment",
    title: "Recruitment & HR",
    description:
      "Streamline the hiring process with our virtual career and job fairs for recruiters.",
    href: "/solutions/recruitment",
  },
  {
    id: "internal-events",
    title: "Internal Events",
    description:
      "Educate and empower your employees with our virtual events for organizations.",
    href: "/solutions/internal-events",
  },
] as const;

export const INDUSTRY_SOLUTION_CARDS = [
  // Tab 1: Tradeshows & Conferences
  {
    id: "trade-show",
    title: "Virtual Trade Show Platform",
    description: "Help businesses drive more sales leads",
    href: "/solutions/trade-shows",
    category: "tradeshows-conferences",
    icon: "Store",
  },
  {
    id: "conference",
    title: "Virtual Conference Platform",
    description: "Connect like-minded people from around the world",
    href: "/solutions/conferences",
    category: "tradeshows-conferences",
    icon: "Presentation",
  },
  {
    id: "exhibition",
    title: "Virtual Exhibition Platform",
    description: "Spark interest for exhibitor products and services",
    href: "/solutions/exhibitions",
    category: "tradeshows-conferences",
    icon: "LayoutGrid",
  },
  {
    id: "product-launch",
    title: "Virtual Product Launch Platform",
    description: "Sell to Global Markets with a Virtual Product Launch",
    href: "/solutions/product-launches",
    category: "tradeshows-conferences",
    icon: "Rocket",
  },
  {
    id: "food-show",
    title: "Virtual Food Show Platform",
    description: "Access Global Buyers & Suppliers at a Virtual Food Show",
    href: "/solutions/exhibitions",
    category: "tradeshows-conferences",
    icon: "Utensils",
  },
  {
    id: "auto-show",
    title: "Virtual Auto Show Platform",
    description: "Rev Up Demand Generation With a Virtual Motor Show",
    href: "/solutions/product-launches",
    category: "tradeshows-conferences",
    icon: "Car",
  },
  // Tab 2: Education
  {
    id: "edu-university-job",
    title: "Virtual University Job Platform",
    description: "Connect Students and Employers With a Virtual University Job Fair",
    href: "/solutions/education",
    category: "education",
    icon: "Briefcase",
  },
  {
    id: "edu-open-day",
    title: "Virtual Open Day Platform",
    description: "Attract Admission Applications With a Virtual Open Day",
    href: "/solutions/education",
    category: "education",
    icon: "GraduationCap",
  },
  {
    id: "edu-education",
    title: "Virtual Education Platform",
    description: "Connect Schools and Students with a Virtual Education Fair",
    href: "/solutions/education",
    category: "education",
    icon: "BookOpen",
  },
  {
    id: "edu-graduation",
    title: "Virtual Graduation Platform",
    description: "Celebrate Your Students with a Virtual Graduation Ceremony",
    href: "/solutions/education",
    category: "education",
    icon: "Award",
  },
  {
    id: "edu-alumni",
    title: "Virtual Alumni Networking Platform",
    description: "Connect Your Alumni Worldwide with A Virtual Alumni Networking Event",
    href: "/solutions/education",
    category: "education",
    icon: "Users",
  },
  {
    id: "edu-housing",
    title: "Virtual Housing Fair Platform",
    description: "Help Students Find Accommodations Easily with a Virtual Housing Fair",
    href: "/solutions/education",
    category: "education",
    icon: "Building2",
  },
  // Tab 3: Recruitment & HR
  {
    id: "hr-career",
    title: "Virtual Career Platform",
    description: "Engage Top Talent with a Virtual Career Fair",
    href: "/solutions/recruitment",
    category: "recruitment",
    icon: "Briefcase",
  },
  {
    id: "hr-job",
    title: "Virtual Job Platform",
    description: "Help Organizations Find Top Talent With a Virtual Job Fair",
    href: "/solutions/recruitment",
    category: "recruitment",
    icon: "UserCheck",
  },
  {
    id: "hr-diversity",
    title: "Virtual Diversity Hiring Fair Platform",
    description: "Attract the Right Talent With a Virtual Diversity Hiring Fair",
    href: "/solutions/recruitment",
    category: "recruitment",
    icon: "Users",
  },
  // Tab 4: Internal Events
  {
    id: "int-onboarding",
    title: "Virtual Onboarding Fair",
    description: "Set Your New Employees Up for Success With a Virtual Onboarding Fair",
    href: "/solutions/internal-events",
    category: "internal-events",
    icon: "UserPlus",
  },
  {
    id: "int-benefits",
    title: "Virtual Benefits Fair Platform",
    description: "Educate Employees About Benefits with a Virtual Benefits Fair",
    href: "/solutions/internal-events",
    category: "internal-events",
    icon: "HeartHandshake",
  },
  {
    id: "int-food-show",
    title: "Virtual Food Show Platform",
    description: "Access Global Buyers & Suppliers at a Virtual Food Show",
    href: "/solutions/internal-events",
    category: "internal-events",
    icon: "Utensils",
  },
] as const;

export const ALL_SOLUTIONS_SECTIONS = [
  {
    id: "tradeshows-conferences",
    title: "Tradeshows & Conferences",
    cards: [
      ...INDUSTRY_SOLUTION_CARDS.filter((c) => c.category === "tradeshows-conferences"),
      {
        id: "property-show",
        title: "Virtual Property Show",
        description: "Showcase Properties Globally with a Virtual Property Show",
        href: "/solutions/exhibitions",
        icon: "Building2",
      },
      {
        id: "virtual-summit",
        title: "Virtual Summit Platform",
        description: "Share Knowledge & Engage Global Audiences With a Virtual Summit",
        href: "/solutions/conferences",
        icon: "Presentation",
      },
      {
        id: "hybrid-trade-show",
        title: "Hybrid Trade Show",
        description: "Generate Business Through Custom Onsite & Online Events",
        href: "/solutions/hybrid-events",
        icon: "Store",
      },
      {
        id: "in-person-trade-show",
        title: "In Person Trade Show",
        description: "Boost Onsite Lead Generation with an In-Person Trade Show Platform",
        href: "/solutions/in-person-events",
        icon: "Store",
      },
    ],
  },
  {
    id: "education",
    title: "Education",
    cards: INDUSTRY_SOLUTION_CARDS.filter((c) => c.category === "education"),
  },
  {
    id: "recruitment",
    title: "Recruitment & HR",
    cards: INDUSTRY_SOLUTION_CARDS.filter((c) => c.category === "recruitment"),
  },
  {
    id: "internal-events",
    title: "Internal Events",
    cards: INDUSTRY_SOLUTION_CARDS.filter((c) => c.category === "internal-events"),
  },
  {
    id: "onsite-event-solutions",
    title: "Onsite Event Solutions",
    cards: [
      {
        id: "badge-printing",
        title: "Badge Printing & Check-In",
        description: "The Ultimate Event Check In App & Badge Printing Software",
        href: "/solutions/in-person-events",
        icon: "QrCode",
      },
      {
        id: "lead-capture",
        title: "Lead Capture & Retrieval",
        description: "Capture Lead Data at Events Easily With Lead Capture & Retrieval App",
        href: "/solutions/in-person-events",
        icon: "ScanLine",
      },
    ],
  },
  {
    id: "industries",
    title: "Industries",
    cards: [
      {
        id: "ind-university",
        title: "University",
        description:
          "Empowering Education Beyond Boundaries: Your Campus, Our Virtual World. Explore, Engage, Excel - Together Online.",
        href: "/solutions/education",
        icon: "GraduationCap",
      },
      {
        id: "ind-healthcare",
        title: "Healthcare & Pharma",
        description:
          "Innovating Health Interactions: Bridging Gaps Virtually, Revolutionizing Healthcare Connectivity through Virtual Experiences.",
        href: "/solutions/conferences",
        icon: "HeartPulse",
      },
      {
        id: "ind-it",
        title: "Information Technology",
        description:
          "Elevating IT Experiences in the Digital Realm: Uniting Tech Virtually. Where Innovation Meets Connection - Your IT Future, Now Online.",
        href: "/solutions/virtual-events",
        icon: "Cpu",
      },
      {
        id: "ind-retail",
        title: "Retail",
        description:
          "Shaping the Future of Retail, One Virtual Event at a Time. Embrace Change, Elevate Shopping, and Connect with Customers in the Digital Marketplace.",
        href: "/solutions/exhibitions",
        icon: "ShoppingBag",
      },
      {
        id: "ind-financial",
        title: "Financial Services",
        description:
          "Redesigning Financial Engagements: Virtually Connecting Your Prosperity. Seamlessly Navigate the Digital Financial Landscape with Our Virtual Events.",
        href: "/solutions/conferences",
        icon: "Landmark",
      },
      {
        id: "ind-event-services",
        title: "Event Services",
        description:
          "Transforming Events into Extraordinary Experiences, Virtually. Where Creativity Meets Connectivity, Elevating Your Occasions in the Digital Realm.",
        href: "/solutions/hybrid-events",
        icon: "Sparkles",
      },
      {
        id: "ind-telecom",
        title: "Telecommunication",
        description:
          "Connecting Telecommunications Virtually, Uniting the World Wirelessly. Navigate the Future of Communication with Our Virtual Events.",
        href: "/solutions/virtual-events",
        icon: "Radio",
      },
      {
        id: "ind-nonprofit",
        title: "Nonprofit",
        description:
          "Empowering Causes, Inspiring Change: Virtual Events for Nonprofits. Uniting Compassion and Connectivity to Transform Lives in the Digital Age.",
        href: "/solutions/virtual-events",
        icon: "HeartHandshake",
      },
    ],
  },
] as const;

// Explicitly labeled as sample development testimonials
export const SAMPLE_TESTIMONIALS = [
  {
    id: "t1",
    quote:
      "Attending the event was an incredible experience. The speakers were inspiring, the networking was invaluable, and the overall atmosphere was electric. It's a reminder of the unique power of in-person events in today's digital age. Can't wait for the next one!",
    name: "Lisa Taylor-Stone",
    designation: "Development Cooperation and Resource Mobilization",
    avatar: "/images/testimonial-lisa.png",
  },
  {
    id: "t2",
    quote:
      "Attending the virtual event was a fantastic experience! The online platform was user-friendly, sessions were top-notch, and networking opportunities were surprisingly engaging. Kudos to the organizers for a job well done!",
    name: "Ian Bruce",
    designation: "Event Coordinator and School Account Manager",
    avatar: "/images/testimonial-ian.png",
  },
  {
    id: "t3",
    quote:
      "Attending the hybrid event was a revelation! The seamless integration of virtual and in-person experiences created convenience without compromising engagement. It felt like I was right there, thanks to top-notch livestreams and interactive sessions. Kudos to the organizers for revolutionizing event experiences!",
    name: "Jennifer Abraham",
    designation: "Professor and Technical Chair",
    avatar: "/images/testimonial-jennifer.png",
  },
] as const;

export interface SolutionPageDetail {
  slug: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  heroImage: string;
  highlights: string[];
  benefits: Array<{ title: string; description: string }>;
}

export const SOLUTION_PAGES: Record<string, SolutionPageDetail> = {
  "hybrid-events": {
    slug: "hybrid-events",
    eyebrow: "Hybrid Event Software",
    title: "Unify In-Person & Virtual Audiences Without Compromise",
    subtitle:
      "Deliver synchronized keynotes, unified mobile and web polling, and cross-channel networking across physical and digital venues.",
    heroImage: "/images/solution-hybrid.jpg",
    highlights: [
      "QR ticket check-in for physical doors + instant virtual lobby entry",
      "Shared live polls & moderated Q&A combining in-room and remote attendees",
      "Cross-format 1-to-1 matchmaking and meeting scheduling",
      "Unified attendance, engagement, and sponsor ROI reporting",
    ],
    benefits: [
      { title: "Single Source of Truth", description: "Manage one registration flow, one agenda, and one analytics dashboard for every attendee regardless of how they join." },
      { title: "Sponsor Visibility Everywhere", description: "Showcase sponsors on physical stage screens, mobile apps, and virtual atrium banners simultaneously." },
      { title: "Resilient Live Streaming", description: "Low-latency LiveKit-ready broadcasts with automatic attendance tracking and instant post-session feedback." },
    ],
  },
  "virtual-events": {
    slug: "virtual-events",
    eyebrow: "Virtual Event Platform",
    title: "Immersive 3D Virtual Venues That Feel Alive",
    subtitle:
      "Move beyond flat video calls with architectural lobbies, interactive exhibit halls, auditoriums, and real-time networking lounges.",
    heroImage: "/images/solution-virtual.webp",
    highlights: [
      "Custom branded 3D Lobby, Exhibit Hall, Auditorium & Networking Lounge",
      "Interactive exhibitor stands with product showcases and PDF brochures",
      "Real-time WebSocket polls, Q&A, and live attendee notifications",
      "Global accessibility across desktop, tablet, and mobile browsers",
    ],
    benefits: [
      { title: "Zero Travel Barriers", description: "Reach international speakers, sponsors, and delegates from any region while slashing venue carbon footprint." },
      { title: "Measurable Booth Engagement", description: "Track every booth visit, brochure download, and meeting request in real time." },
      { title: "Self-Service Exhibitor Portal", description: "Empower sponsors and exhibitors to upload logos, configure stands, and manage leads directly." },
    ],
  },
  "in-person-events": {
    slug: "in-person-events",
    eyebrow: "In-Person Event Management",
    title: "Streamlined On-Site Operations & Attendee Experience",
    subtitle:
      "Simplify registration, QR badge check-in, live room polling, and sponsor lead capture for physical conferences and trade shows.",
    heroImage: "/images/solution-inperson.webp",
    highlights: [
      "Instant QR ticket generation & rapid check-in verification",
      "Mobile-friendly agenda, speaker profiles, and venue floor navigation",
      "Live audience polling and session Q&A from any smartphone",
      "Real-time capacity alerts, waitlists, and attendance exports",
    ],
    benefits: [
      { title: "Faster Door Check-In", description: "Eliminate lobby queues with unique registration codes and verifiable QR tickets." },
      { title: "Live Audience Interaction", description: "Keep conference rooms energized with instant WebSocket polls and moderated Q&A." },
      { title: "Actionable Post-Event Reports", description: "Export registration, check-in, and session feedback reports in CSV or PDF with one click." },
    ],
  },
  "trade-shows": {
    slug: "trade-shows",
    eyebrow: "Trade Shows & Expos",
    title: "Virtual & Hybrid Trade Show Platform Built for Exhibitor ROI",
    subtitle:
      "Give exhibitors branded digital stands, downloadable sales collateral, and direct buyer-seller meeting scheduling.",
    heroImage: "/images/venue-exhibit.jpg",
    highlights: [
      "Multi-hall booth directory with industry & keyword filtering",
      "Single Stand showcases with videos, product catalogs & brochures",
      "Automated lead capture and 1-to-1 buyer meeting scheduling",
      "Sponsorship tiers with impression & click telemetry",
    ],
    benefits: [
      { title: "Turnkey Booth Setup", description: "Exhibitors configure stands, products, and brochures rapidly with admin approval workflows." },
      { title: "High-Intent Lead Capture", description: "Every brochure download and stand visit records verifiable buyer intent." },
      { title: "Flexible Monetization", description: "Create custom sponsorship packages and track slot inventory directly inside Tillu." },
    ],
  },
  conferences: {
    slug: "conferences",
    eyebrow: "Conferences & Summits",
    title: "Multi-Track Conference Management at Enterprise Scale",
    subtitle:
      "Coordinate keynote stages, breakout tracks, speaker directories, and real-time audience engagement in one workspace.",
    heroImage: "/images/venue-auditorium.jpg",
    highlights: [
      "Multi-track session scheduling with speaker assignments",
      "Interactive auditoriums with live streaming & Q&A",
      "Attendee session booking & personalized schedules",
      "Post-session ratings, feedback, and attendance analytics",
    ],
    benefits: [
      { title: "Effortless Agenda Control", description: "Publish, reschedule, and manage speaker rosters with instant updates across attendee portals." },
      { title: "Engaged Delegates", description: "Turn passive listeners into active contributors through live polls and upvoted Q&A." },
      { title: "Enterprise Security", description: "Role-based access control, audit logs, and private visibility options for invitation-only summits." },
    ],
  },
  exhibitions: {
    slug: "exhibitions",
    eyebrow: "Exhibitions & Showcases",
    title: "Interactive Virtual Exhibition Platform",
    subtitle:
      "Present curated showcases, specialty industry shows, food expos, and digital galleries in a visually rich interactive environment.",
    heroImage: "/images/venue-stand.jpg",
    highlights: [
      "High-resolution visual booths and digital product galleries",
      "Downloadable exhibitor spec sheets and brochures",
      "Guided lobby navigation and featured exhibitor highlights",
      "Live Q&A webinars and exhibitor video demos",
    ],
    benefits: [
      { title: "Tailored Venue Aesthetics", description: "Reflect your industry aesthetic across lobby graphics, stand themes, and sponsor placements." },
      { title: "Always-On Discovery", description: "Extend exhibition shelf life beyond live show days with on-demand booth browsing." },
      { title: "Complete Analytics", description: "Understand which booths, products, and brochures attract the most attention." },
    ],
  },
  "product-launches": {
    slug: "product-launches",
    eyebrow: "Product Launches",
    title: "Memorable Virtual & Hybrid Product Launch Experiences",
    subtitle:
      "Build anticipation with custom registration, live reveal keynotes, interactive product stands, and press kit downloads.",
    heroImage: "/images/hero-venue.jpg",
    highlights: [
      "High-impact keynote stage with live reveal Q&A",
      "Dedicated product showcase stands and media kit downloads",
      "Real-time audience sentiment polls during live demos",
      "1-to-1 VIP analyst and customer briefings",
    ],
    benefits: [
      { title: "Global Simultaneous Reach", description: "Launch to customers, press, and regional partners simultaneously across time zones." },
      { title: "Instant Collateral Distribution", description: "Share technical datasheets, brochures, and demo links directly from virtual stands." },
      { title: "Pipeline Attribution", description: "Track registration source, keynote watch time, and post-launch meeting requests." },
    ],
  },
  education: {
    slug: "education",
    eyebrow: "Education & Campuses",
    title: "Virtual Open Days, Academic Conferences & Student Fairs",
    subtitle:
      "Connect prospective students, faculty, and alumni through structured department booths, live webinars, and 1-to-1 advising.",
    heroImage: "/images/venue-lobby.jpg",
    highlights: [
      "Faculty & admissions virtual booths with downloadable prospectuses",
      "Live campus tours and Q&A webinars in the Auditorium",
      "Scheduled 1-to-1 video consultations with admissions advisors",
      "Accessible, mobile-ready interface for students worldwide",
    ],
    benefits: [
      { title: "Global Student Outreach", description: "Engage international applicants without expensive travel fairs." },
      { title: "Structured Department Discovery", description: "Organize stands by faculty, degree level, and student support services." },
      { title: "Safe & Moderated", description: "Role-based permissions and verified registrations protect campus communities." },
    ],
  },
  recruitment: {
    slug: "recruitment",
    eyebrow: "Recruitment & HR",
    title: "Virtual Career Fairs & Talent Acquisition Expos",
    subtitle:
      "Bring employers and candidates together for interactive company booths, live hiring panels, and 1-to-1 video interviews.",
    heroImage: "/images/feature-networking.jpg",
    highlights: [
      "Custom registration fields for experience level and role interest",
      "Employer stands with open role listings and culture brochures",
      "1-to-1 video meeting scheduler & private recruiter chat",
      "Full candidate engagement and booth visit reporting",
    ],
    benefits: [
      { title: "Accelerated Hiring Pipelines", description: "Move candidates from booth visit to 1-to-1 screening video call within minutes." },
      { title: "Employer Brand Showcase", description: "Let hiring teams present authentic culture videos and team Q&As." },
      { title: "Measurable Talent Reach", description: "Analyze attendance, brochure downloads, and interview bookings per employer." },
    ],
  },
  "internal-events": {
    slug: "internal-events",
    eyebrow: "Internal Corporate Events",
    title: "Company Town Halls, Sales Kickoffs & Partner Summits",
    subtitle:
      "Align distributed workforces with secure private events, leadership keynotes, live Q&A, and cross-team networking.",
    heroImage: "/images/venue-networking.jpg",
    highlights: [
      "Private event visibility and role-based access control",
      "Live town hall broadcasts with real-time employee polls & Q&A",
      "Cross-department matchmaking lounges for remote teams",
      "Audit logs and enterprise-grade security controls",
    ],
    benefits: [
      { title: "Inclusive Global Participation", description: "Give every office and remote employee the same front-row interactive experience." },
      { title: "Two-Way Leadership Dialogue", description: "Gauge team sentiment live with instant WebSocket polls and moderated Q&A." },
      { title: "Secure & Auditable", description: "Keep sensitive company updates protected behind authenticated access." },
    ],
  },
};

const BASE_PRICING_FEATURES = [
  "Registration",
  "Login",
  "Client Login",
  "Manage Event",
  "Event template (Lobby and Auditorium)",
  "Manage Agenda",
  "Feedback/Comment",
  "Email OTP Login",
  "SMS OTP Login",
  "Live Polls",
  "Support chat with organiser",
  "Manage Assets",
  "Configure Asset Spots",
  "Configure Video Spots",
  "Manage Photo Gallery",
  "Manage Agency",
  "Customise registration form",
  "Customise login form",
];

const ESSENTIAL_EXTRA_FEATURES = [
  "Manage Exhibitors",
  "Manage Stalls",
  "Manage Stall sales team",
  "Configure Exhibitor Spot",
  "Change spot Size/Color",
  "Photobooth",
  "Flyzoo chat integration (V-O, V-E, V-V)",
  "Zoom Meeting Link",
  "Visitor Report",
  "Feedback Report",
  "Polling Report",
  "Exhibitor Brochure Download Report",
  "Exhibitor Meeting Request Report",
  "Exhibitor Booth Total Users Report",
  "Calendly Integration",
  "Meeting Scheduler",
];

const ENTERPRISE_EXTRA_FEATURES = [
  "5 Games",
  "Youtube/Video/Zoom Live Streaming",
  "Networking Rooms",
  "Group chat in Networking",
  "Group Video Calls",
  "1-1 Video Call with Exhibitor",
];

export const DEFAULT_PRICING_PLANS = [
  {
    id: "default-hosted-standard",
    slug: "hosted-standard",
    name: "Standard",
    deploymentType: "HOSTED" as const,
    priceAmount: "99.00",
    currency: "GBP",
    billingPeriod: "per stand per month",
    description:
      "Ideal for single-track webinars, workshops, and focused virtual meetups hosted on Tillu cloud.",
    features: ["Per stand per month", "Max 500 visitors", ...BASE_PRICING_FEATURES],
    isPopular: false,
  },
  {
    id: "default-hosted-essential",
    slug: "hosted-essential",
    name: "Essential",
    deploymentType: "HOSTED" as const,
    priceAmount: "199.00",
    currency: "GBP",
    billingPeriod: "per stand per month",
    description:
      "Our most popular package for multi-session hybrid conferences, trade shows, and sponsor booths.",
    features: [
      "Per stand per month",
      "Max 1000 visitors",
      ...BASE_PRICING_FEATURES,
      ...ESSENTIAL_EXTRA_FEATURES,
    ],
    isPopular: true,
  },
  {
    id: "default-hosted-enterprise",
    slug: "hosted-enterprise",
    name: "Enterprise",
    deploymentType: "HOSTED" as const,
    priceAmount: "299.00",
    currency: "GBP",
    billingPeriod: "per stand per month",
    description:
      "Full-scale hybrid & virtual festival capabilities with unlimited booths and dedicated support.",
    features: [
      "Per stand per month",
      "Max 2000 visitors",
      ...BASE_PRICING_FEATURES,
      ...ESSENTIAL_EXTRA_FEATURES,
      ...ENTERPRISE_EXTRA_FEATURES,
    ],
    isPopular: false,
  },
  {
    id: "default-self-managed-standard",
    slug: "self-managed-standard",
    name: "Standard",
    deploymentType: "SELF_MANAGED" as const,
    priceAmount: "10000.00",
    currency: "GBP",
    billingPeriod: "annual license",
    description:
      "Self-managed annual platform deployment for organizations running recurring regional events.",
    features: [
      "Annual license (Up to 12 events/year)",
      "Dedicated single-tenant cloud deployment",
      ...BASE_PRICING_FEATURES,
    ],
    isPopular: false,
  },
  {
    id: "default-self-managed-essential",
    slug: "self-managed-essential",
    name: "Essential",
    deploymentType: "SELF_MANAGED" as const,
    priceAmount: "20000.00",
    currency: "GBP",
    billingPeriod: "annual license",
    description:
      "Unlimited annual events with enterprise SSO, custom 3D virtual halls, and full analytics suite.",
    features: [
      "Annual license (Unlimited events)",
      "Custom 3D virtual venue architecture packs",
      ...BASE_PRICING_FEATURES,
      ...ESSENTIAL_EXTRA_FEATURES,
    ],
    isPopular: true,
  },
  {
    id: "default-self-managed-enterprise",
    slug: "self-managed-enterprise",
    name: "Enterprise",
    deploymentType: "SELF_MANAGED" as const,
    priceAmount: "30000.00",
    currency: "GBP",
    billingPeriod: "annual license",
    description:
      "Global multi-brand deployment with full source/infrastructure flexibility and 24/7 engineering SLA.",
    features: [
      "Global multi-brand deployment",
      "Private VPC or on-premise PostgreSQL",
      ...BASE_PRICING_FEATURES,
      ...ESSENTIAL_EXTRA_FEATURES,
      ...ENTERPRISE_EXTRA_FEATURES,
    ],
    isPopular: false,
  },
];

export const DEFAULT_BLOG_POSTS = [
  {
    id: "default-blog-1",
    title: "10 Tips for Hosting Successful Online Events That Drive Engagement",
    slug: "10-tips-for-hosting-successful-online-events-that-drive-engagement",
    excerpt:
      "As the digital landscape continues to evolve, online events have become an indispensable tool for businesses to connect with their audience, showcase their expertise, and foster meaningful interactions.",
    content: `As the digital landscape continues to evolve, online events have become an indispensable tool for businesses to connect with their audience, showcase their expertise, and foster meaningful interactions. However, ensuring that your virtual event captures and retains attendees' attention requires meticulous planning and creativity. Whether you're hosting a webinar, a virtual conference, or a live-streamed workshop, these 10 tips will help you create engaging online events that leave a lasting impact.

### 1. Define Clear Goals and Objectives
Before diving into the logistics, establish what you aim to achieve with your online event. Are you looking to generate leads, educate your audience, or build brand awareness? Clear goals will guide your planning process and help measure success.

### 2. Choose the Right Platform
The success of your online event heavily depends on the platform you select. Consider features like ease of use, interactive tools, and compatibility with various devices. Popular options include Zoom, Microsoft Teams, and Hopin.

### 3. Invest in High-Quality Audio and Video
First impressions matter. Ensure your audio and video setup is professional. Use a good microphone, proper lighting, and a high-definition camera to provide a seamless experience.

### 4. Create a Compelling Agenda
Outline a structured agenda that balances informative content with interactive sessions. Break down the event into segments to keep attendees engaged and avoid monotony.

### 5. Promote Your Event Effectively
Effective promotion is key to attracting attendees. Leverage email marketing, social media, and your website to spread the word. Use a clear call-to-action (CTA) like **"Register Now for Our Engaging Online Event"** to drive sign-ups.

### 6. Leverage Interactive Features
Incorporate features such as polls, Q&A sessions, and breakout rooms to encourage participation. Interactive elements keep attendees invested and create a more dynamic experience.

### 7. Provide Valuable Content
Content is king, even in online events. Focus on delivering insightful, actionable, and relevant information that addresses your audience's pain points.

### 8. Engage with Visuals
Visual storytelling can significantly enhance your presentation. Use slides, videos, and animations to make your content visually appealing and easy to digest.

### 9. Encourage Networking Opportunities
Networking is often a highlight of in-person events, and it's equally crucial online. Facilitate connections through virtual lounges, chat rooms, or one-on-one meeting options.

### 10. Follow Up After the Event
Don't let your efforts end when the event concludes. Send a follow-up email with highlights, key takeaways, and a feedback form. This reinforces the value of your event and helps build long-term relationships.

To learn more about how Tillu can assist you in planning and executing impactful online events, visit our [website](/) today. Explore our services and let us help you take your virtual events to the next level!

**By implementing these 10 tips, you can transform your online events into engaging, memorable experiences that resonate with your audience. Ready to elevate your virtual event strategy? Contact Tillu in London for expert guidance and solutions tailored to your needs.**`,
    coverImage: "/images/blog/online-events-tips.jpg",
    category: "Online Events",
    publishedAt: new Date("2026-12-01T10:00:00Z"),
    author: { name: "TillU Editorial Team", jobTitle: "Event Architecture" },
  },
  {
    id: "default-blog-2",
    title: "Why Businesses in London Are Embracing Virtual Exhibitions",
    slug: "why-businesses-in-london-are-embracing-virtual-exhibitions",
    excerpt:
      "In the bustling city of London, businesses have always been quick to adapt to new technologies and trends.",
    content: `In the bustling city of London, businesses have always been quick to adapt to new technologies and trends. One significant shift in recent years has been the growing embrace of **virtual exhibitions**. These digital platforms are revolutionizing the way companies showcase their products, connect with clients, and drive growth. But why exactly are businesses in London turning to virtual exhibitions, and how can they benefit your business?

### The Rise of Virtual Exhibitions in London
London is home to a diverse range of industries, from tech startups to luxury brands, all vying for attention in a competitive market. Traditional trade shows have long been a cornerstone of networking and lead generation. However, the challenges posed by the COVID-19 pandemic and the increasing need for cost-effective, sustainable solutions have accelerated the adoption of virtual exhibitions.

Virtual exhibitions allow businesses to create immersive, interactive online spaces where they can showcase products, host webinars, and engage with attendees. This flexibility has proven invaluable for London businesses aiming to expand their reach without the logistical and financial constraints of physical events.

### Key Benefits of Virtual Exhibitions

1. **Global Reach with Local Charm**
Unlike traditional trade shows that limit attendance to those who can travel, virtual exhibitions enable businesses to attract a global audience. This is particularly valuable for London-based companies, as the city's reputation for innovation and quality can now be showcased on an international stage.
2. **Cost-Effectiveness**
Renting physical exhibition spaces in London can be expensive. Virtual exhibitions eliminate the need for venue costs, travel expenses, and booth setups, making it a budget-friendly option for businesses of all sizes.
3. **Enhanced Data and Insights**
Virtual platforms provide detailed analytics, including visitor behavior, engagement levels, and lead tracking. This data helps businesses in London refine their marketing strategies and make informed decisions.
4. **Eco-Friendly Approach**
Sustainability is a growing concern, and virtual exhibitions drastically reduce the carbon footprint associated with traditional events. For London businesses that value eco-consciousness, this shift aligns with their corporate social responsibility goals.
5. **Convenience and Flexibility**
Virtual exhibitions can be accessed anytime, anywhere. This convenience is particularly appealing in a fast-paced city like London, where professionals value flexibility.

### How to Leverage Virtual Exhibitions for Your Business
To maximize the benefits of virtual exhibitions, it's essential to have a strategic approach. Here are some tips:

- **Engage Your Audience:** Use interactive tools such as live chats, Q&A sessions, and polls to keep attendees engaged.
- **Showcase Your Unique Value:** Highlight what sets your business apart, whether it's innovative products or exceptional customer service.
- **Promote Your Event:** Utilize social media, email marketing, and SEO to drive traffic to your virtual booth.

### Tillu: Your Partner in Virtual Exhibition Success
At **Tillu**, we understand the unique challenges and opportunities that come with organizing virtual exhibitions. Whether you're looking to host a standalone event or integrate virtual elements into a hybrid trade show, we're here to help. With our expertise, you can create impactful experiences that leave a lasting impression on your audience.

Ready to take your business to the next level? [Learn more about our virtual exhibition solutions.](/solutions/virtual-events)`,
    coverImage: "/images/blog/london-virtual-exhibitions.jpg",
    category: "Virtual Exhibitions",
    publishedAt: new Date("2026-11-24T10:00:00Z"),
    author: { name: "TillU Editorial Team", jobTitle: "Virtual Venues" },
  },
  {
    id: "default-blog-3",
    title: "The Future of Trade Shows: Hybrid Events and Their Benefits",
    slug: "the-future-of-trade-shows-hybrid-events-and-their-benefits",
    excerpt:
      "Trade shows have long been a cornerstone for businesses looking to showcase their products, network with industry leaders, and engage with potential customers",
    content: `Trade shows have long been a cornerstone for businesses looking to showcase their products, network with industry leaders, and engage with potential customers. However, in recent years, the landscape of trade shows has undergone a significant transformation. As digital advancements continue to reshape the way we connect, **hybrid events** have emerged as the future of trade shows. These events seamlessly blend in-person and virtual experiences, offering unparalleled flexibility and access.

### What Are Hybrid Trade Shows?
Hybrid trade shows combine the best of both worlds. They allow attendees to participate either physically at the event venue or virtually from anywhere in the world. This hybrid model bridges the gap between the traditional in-person format and the growing demand for online interactions, making it easier for businesses to reach a wider audience.

For example, a business may present their latest products at an in-person trade show booth while simultaneously streaming a live demonstration for virtual attendees. This allows for real-time interactions, Q&A sessions, and networking opportunities, regardless of whether participants are physically present or joining remotely.

### The Benefits of Hybrid Events

1. **Wider Reach and Increased Accessibility**
One of the biggest advantages of hybrid trade shows is their ability to reach a global audience. With a virtual option, individuals who may not have been able to attend the event due to geographical, financial, or time constraints can now participate. This expanded reach opens up new opportunities for businesses to connect with potential clients, partners, and influencers from across the globe.
2. **Enhanced Networking Opportunities**
Networking is a key component of any trade show, and hybrid events take this to the next level. In addition to face-to-face interactions, virtual attendees can also engage in online discussions, one-on-one meetings, and networking lounges. The use of digital platforms further enhances the ability to make meaningful connections that might have been missed in a traditional in-person setting.
3. **Cost-Effectiveness**
Hybrid events provide businesses with a cost-effective way to participate in trade shows. By offering a virtual option, organizations can save on travel, accommodation, and other expenses associated with attending events in person. Additionally, hybrid formats allow for content to be recorded and repurposed, providing a lasting ROI that can continue to generate leads long after the event ends.
4. **Data and Analytics**
The digital component of hybrid events offers invaluable insights into attendee behavior. Through virtual platforms, event organizers can gather detailed analytics on who attended, which sessions were most popular, and how attendees interacted with exhibitors. This data can be leveraged to refine future events, optimize marketing strategies, and improve overall event experiences.
5. **Environmental Impact**
With the growing concern for sustainability, hybrid events are a step in the right direction. By reducing the need for travel and minimizing the carbon footprint of large-scale in-person events, hybrid trade shows offer an eco-friendly alternative that aligns with the increasing demand for green initiatives.

### Why Hybrid Events Are the Future of Trade Shows
As businesses continue to adapt to changing circumstances, hybrid events are becoming the go-to solution for trade shows in 2025 and beyond. They offer a level of flexibility and inclusivity that traditional events simply cannot match. The ability to connect with attendees on a global scale, save costs, and gather valuable data makes hybrid trade shows an attractive option for organizations of all sizes.

Moreover, the evolving technology behind hybrid events ensures that virtual experiences will continue to improve, providing smoother interactions, better content delivery, and more dynamic networking features. As we look to the future, hybrid events are poised to revolutionize the trade show industry, providing businesses with innovative ways to engage with their audience.

If you're looking to make the most of the evolving trade show landscape, Tillu can help you leverage the benefits of **hybrid events**. Our expertise in event management and virtual solutions can ensure your business stays ahead of the curve. [Get in touch with Tillu today](/contact) and explore how hybrid events can drive your success!`,
    coverImage: "/images/blog/future-trade-shows-hybrid.jpg",
    category: "Hybrid Events",
    publishedAt: new Date("2026-11-15T10:00:00Z"),
    author: { name: "TillU Editorial Team", jobTitle: "Hybrid Strategy" },
  },
];
