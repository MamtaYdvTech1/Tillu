import { z } from "zod";

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number"),
  company: z.string().trim().max(120).optional(),
  jobTitle: z.string().trim().max(120).optional(),
  role: z.enum(["ATTENDEE", "EXHIBITOR", "EVENT_ORGANIZER"]).optional().default("ATTENDEE"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otpCode: z.string().trim().regex(/^\d{6}$/, "OTP code must be 6 digits"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Reset token is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const demoRequestSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email("Please enter a valid work email").toLowerCase(),
  company: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  eventType: z.enum(["Hybrid", "Virtual", "In-Person"]).default("Hybrid"),
  expectedSize: z.string().trim().max(80).optional().default(""),
  preferredDate: z.string().trim().max(80).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  recaptchaToken: z.string().trim().optional().default(""),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").toLowerCase(),
  phone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().max(150).optional().default(""),
  message: z.string().trim().min(5, "Please enter a brief message").max(2000),
  source: z.enum(["footer", "contact_page"]).optional().default("footer"),
  recaptchaToken: z.string().trim().optional().default(""),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  recaptchaToken: z.string().trim().optional().default(""),
});

export const eventCreateSchema = z.object({
  title: z.string().trim().min(3, "Event title is required").max(160),
  slug: z.string().trim().min(3).max(180).optional(),
  summary: z.string().trim().min(10, "Provide a concise event summary").max(400),
  description: z.string().trim().min(20, "Provide full event details").max(10000),
  eventType: z.enum(["VIRTUAL", "IN_PERSON", "HYBRID"]),
  status: z.enum(["DRAFT", "PUBLISHED", "REGISTRATION_OPEN", "REGISTRATION_CLOSED", "LIVE", "COMPLETED", "CANCELLED"]).optional(),
  visibility: z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]).optional().default("PUBLIC"),
  bannerImage: z.string().trim().optional().nullable(),
  venueName: z.string().trim().max(180).optional().nullable(),
  venueAddress: z.string().trim().max(300).optional().nullable(),
  virtualLobbyTitle: z.string().trim().max(180).optional().nullable(),
  capacity: z.coerce.number().int().min(1).max(500000).default(500),
  allowDuplicateReg: z.boolean().optional().default(false),
  registrationDeadline: z.string().optional().nullable(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  timezone: z.string().trim().default("Europe/London"),
  ticketPrice: z.coerce.number().min(0).max(100000).default(0),
  currency: z.string().trim().length(3).default("GBP"),
  categoryId: z.string().optional().nullable(),
  customFields: z.array(z.object({
    key: z.string(),
    label: z.string(),
    type: z.enum(["text", "select"]),
    options: z.array(z.string()).optional(),
    required: z.boolean().default(false),
  })).optional().default([]),
});

export const eventRegistrationSchema = z.object({
  eventId: z.string().min(1),
  ticketType: z.string().trim().min(1).max(80).default("General Admission"),
  attendanceMode: z.enum(["VIRTUAL", "IN_PERSON", "HYBRID"]).default("VIRTUAL"),
  customResponses: z.record(z.string(), z.string()).optional().default({}),
});

export const pollCreateSchema = z.object({
  eventId: z.string().min(1),
  sessionId: z.string().optional().nullable(),
  question: z.string().trim().min(5, "Question must be at least 5 characters").max(400),
  options: z.array(z.string().trim().min(1).max(200)).min(2, "Provide at least 2 options").max(8),
});

export const pollVoteSchema = z.object({
  optionId: z.string().min(1, "Select an option to vote"),
});

export const exhibitorSchema = z.object({
  eventId: z.string().min(1),
  companyName: z.string().trim().min(2).max(140),
  tagline: z.string().trim().max(200).optional(),
  description: z.string().trim().min(10).max(4000),
  logoUrl: z.string().trim().optional().nullable(),
  bannerUrl: z.string().trim().optional().nullable(),
  websiteUrl: z.string().trim().optional().nullable(),
  contactEmail: z.string().trim().email().toLowerCase(),
  industry: z.string().trim().max(100).optional(),
  boothNumber: z.string().trim().max(50).optional().default("Hall A - Stand 10"),
  welcomeNote: z.string().trim().max(1000).optional(),
});

export const sponsorSchema = z.object({
  eventId: z.string().min(1),
  packageId: z.string().optional().nullable(),
  companyName: z.string().trim().min(2).max(140),
  logoUrl: z.string().trim().optional().nullable(),
  bannerUrl: z.string().trim().optional().nullable(),
  websiteUrl: z.string().trim().optional().nullable(),
  placement: z.string().trim().max(100).default("Lobby Banner"),
});

export const messageSchema = z.object({
  recipientId: z.string().min(1),
  eventId: z.string().optional().nullable(),
  body: z.string().trim().min(1, "Message cannot be empty").max(2000),
});

export const meetingSchema = z.object({
  recipientId: z.string().min(1),
  eventId: z.string().optional().nullable(),
  title: z.string().trim().min(3).max(140),
  scheduledAt: z.string().min(1),
  durationMin: z.coerce.number().int().min(15).max(120).default(30),
  notes: z.string().trim().max(1000).optional(),
});

export const blogPostSchema = z.object({
  title: z.string().trim().min(5).max(200),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20),
  coverImage: z.string().trim().optional().nullable(),
  category: z.string().trim().min(2).max(60).default("Event Strategy"),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  metaDescription: z.string().trim().max(320).optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const contactUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "CONTACTED", "RESOLVED"]).optional(),
  internalNotes: z.string().trim().max(4000).optional(),
});

export const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number"),
  company: z.string().trim().max(120).optional().default(""),
  jobTitle: z.string().trim().max(120).optional().default(""),
  roleName: z.enum(["SUPER_ADMIN", "ADMIN", "EVENT_ORGANIZER", "EXHIBITOR", "ATTENDEE"]),
});

export const pageMetadataEntrySchema = z.object({
  path: z.string().trim().min(1),
  label: z.string().trim().min(1),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(320),
  ogImage: z.string().trim().max(300).optional().default(""),
});

export const pricingUpdateSchema = z.object({
  priceAmount: z.coerce.number().min(0).max(1000000),
  description: z.string().trim().min(10).max(500).optional(),
  features: z.array(z.string().trim().min(2)).optional(),
  stripePriceId: z.string().trim().optional().nullable(),
  isActive: z.boolean().optional(),
});
