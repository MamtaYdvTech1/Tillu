import { PrismaClient, RoleName } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  email: z.string().trim().email("Valid ADMIN_EMAIL is required").toLowerCase(),
  password: z
    .string()
    .min(10, "ADMIN_PASSWORD must be at least 10 characters")
    .regex(/[A-Z]/, "ADMIN_PASSWORD needs an uppercase letter")
    .regex(/[a-z]/, "ADMIN_PASSWORD needs a lowercase letter")
    .regex(/[0-9]/, "ADMIN_PASSWORD needs a digit"),
  name: z.string().trim().min(2).max(100).default("Platform Super Admin"),
});

async function main() {
  if (!process.env.ADMIN_EMAIL && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(".env");
    } catch {
      // Ignore if .env is not present (e.g. CI or cloud shell)
    }
  }

  const parsed = schema.safeParse({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    name: process.env.ADMIN_NAME || "Platform Super Admin",
  });

  if (!parsed.success) {
    console.error("Invalid provisioning environment variables:");
    for (const issue of parsed.error.issues) {
      console.error(` - ${issue.message}`);
    }
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const role = await prisma.role.upsert({
      where: { name: RoleName.SUPER_ADMIN },
      update: {},
      create: {
        name: RoleName.SUPER_ADMIN,
        label: "Super Admin",
        description: "Full platform control including users, roles, billing, and system settings.",
        permissions: ["*"],
      },
    });

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.upsert({
      where: { email: parsed.data.email },
      update: {
        name: parsed.data.name,
        passwordHash,
        isActive: true,
        deletedAt: null,
        roleId: role.id,
      },
      create: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        emailVerified: new Date(),
        isActive: true,
        roleId: role.id,
      },
    });

    console.log(`Provisioned SUPER_ADMIN account cleanly for ${user.email} (id: ${user.id}).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Admin provisioning failed:", err);
  process.exit(1);
});
