import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { AnimatedHeading } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Tillu Events Ltd collects, uses, shares, and protects information across our website, virtual venues, and hybrid event services.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="relative isolate overflow-hidden py-12 md:py-16">
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <AnimatedHeading
          as="h1"
          className="font-heading text-3xl sm:text-4xl font-bold text-[#FFC400]"
        >
          Privacy Policy
        </AnimatedHeading>

        <div className="tillu-card-cosmic mt-8 space-y-6 rounded-3xl p-6 sm:p-10 text-sm leading-relaxed text-[#E4D7FF] [&_h2]:text-[#FFC400] [&_h3]:text-[#F3D58A]">
          <section className="space-y-3">
            <p>
              Tillu Events Ltd. (&ldquo;Tillu&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or
              &ldquo;our&rdquo;) respects your privacy. This Privacy Policy describes how we
              collect, use, disclose, transfer, and protect information when you visit our website or
              use our virtual, hybrid, and in-person event platform, applications, and related
              services (collectively, the &ldquo;Services&rdquo;).
            </p>
            <p>
              Capitalized terms not defined in this Privacy Policy have the meanings set forth in our{" "}
              <Link href="/terms-of-use" className="font-semibold text-[#FFC400] underline">
                Terms of Use
              </Link>
              .
            </p>
            <p>
              If you have any questions about this Privacy Policy or our data practices, please
              contact us using the details in the &ldquo;Contact Us&rdquo; section below before
              using the Services.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">1. Consent</h2>
            <p>
              By accessing, registering for, or using our website or Services, you acknowledge that
              you have read and understood this Privacy Policy and consent to the collection, use,
              storage, and disclosure of your information as described herein. Where required by
              applicable law, we will obtain your explicit consent before processing personal data
              for specific purposes such as marketing communications or optional matchmaking
              features.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              2. Collection of Information
            </h2>

            <h3 className="font-semibold text-[#1E0A3C]">Personal Information</h3>
            <p>
              We collect personal information that you voluntarily provide to us when you register
              for an account, sign up for an event, request a product demonstration, subscribe to our
              newsletter, submit an inquiry, or interact with exhibitors and attendees. This may
              include your full name, email address, phone number, job title, company or
              organization name, billing details, profile biography, and event registration
              responses.
            </p>

            <h3 className="font-semibold text-[#1E0A3C]">Non-Personal &amp; Technical Information</h3>
            <p>
              When you visit our website or join an event, our servers may automatically record
              non-identifying technical data such as your browser type, operating system, device
              identifiers, IP address, referring URLs, pages viewed, session durations, and
              interaction logs within virtual lobbies, auditoriums, and exhibitor stands.
            </p>

            <h3 className="font-semibold text-[#1E0A3C]">
              Purposes of Automatically Collected Information
            </h3>
            <p>
              We use automatically collected technical information to maintain platform security,
              diagnose technical issues, optimize streaming and page performance, prevent fraud or
              unauthorized access, and provide event organizers with aggregated attendance and
              engagement analytics.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              3. Use of Information
            </h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                Provide, operate, and maintain the Services, including issuing QR check-in passes,
                enabling live webinar and chat participation, and managing exhibitor booths.
              </li>
              <li>
                Authenticate accounts and enforce role-based permissions across organizers,
                exhibitors, speakers, and attendees.
              </li>
              <li>
                Process event registrations, demo requests, contact inquiries, and verified payment
                transactions through our payment processors.
              </li>
              <li>
                Deliver transactional emails, event reminders, and (where opted in) product updates
                or newsletters.
              </li>
              <li>
                Enable opt-in attendee networking, connection requests, and 1-to-1 meeting
                scheduling.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              4. Disclosure &amp; Transfers
            </h2>
            <p>
              We do not sell your personal information. We may share relevant registration and
              engagement data with the specific event organizer hosting an event you register for,
              or with an exhibitor whose booth you explicitly visit, download brochures from, or
              book a meeting with. We may also transfer data to trusted infrastructure, email, and
              payment service providers operating under strict confidentiality obligations.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              5. Third-Party Exceptions
            </h2>
            <p>
              We may disclose personal information if required to do so by law, court order, or
              governmental regulation, or when we believe in good faith that disclosure is
              necessary to protect our rights, investigate fraud, enforce our Terms of Use, or
              safeguard the safety of our users or the public. In the event of a corporate merger,
              acquisition, or asset transfer, user data may be transferred subject to continued
              privacy protections.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">6. Use of Cookies</h2>
            <p>
              Tillu uses essential session cookies and security tokens to keep you signed in,
              remember your preferences, and protect forms against unauthorized requests. You may
              configure your browser to refuse cookies, though certain authenticated features of the
              platform may not function properly without essential cookies.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">7. Security</h2>
            <p>
              We implement administrative, technical, and physical safeguards designed to protect
              personal data against loss, misuse, and unauthorized access. Passwords are stored
              using salted cryptographic hashing, administrative actions are recorded in audit
              logs, and payment card numbers are processed directly by PCI-compliant payment
              providers and never stored on Tillu servers.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              8. Forums, Interactive Features, Public Areas &amp; Third Parties
            </h2>
            <p>
              Information you choose to post in public session Q&amp;A threads, community polls,
              chat rooms, or networking profiles may be visible to other registered participants of
              the same event. Our website may also contain links to third-party websites; we are
              not responsible for the privacy practices or content of external sites.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">9. Retention</h2>
            <p>
              We retain personal information only for as long as necessary to fulfill the purposes
              outlined in this Privacy Policy, support active event workspaces, comply with legal
              and accounting obligations, resolve disputes, and enforce our agreements.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              10. Amendment of This Privacy Policy
            </h2>
            <p>
              We may update this Privacy Policy periodically to reflect changes in our Services or
              applicable legal requirements. When we make material updates, we will revise the
              updated policy on this page and, where appropriate, notify registered users by email
              or platform notice.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              11. Access and Accuracy
            </h2>
            <p>
              You may review and update your profile information through your account settings.
              Depending on your jurisdiction, you have the right to:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Request access to the personal information we hold about you.</li>
              <li>Request correction of inaccurate or incomplete personal data.</li>
              <li>Request deletion or restriction of processing of your personal data.</li>
              <li>Withdraw consent or unsubscribe from marketing communications at any time.</li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              12. Service Providers
            </h2>
            <p>
              We engage vetted third-party service providers for cloud hosting, media storage,
              real-time audio/video streaming, transactional email delivery, and payment processing.
              These providers are authorized to process personal information solely as needed to
              deliver services on our behalf.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">13. Contact Us</h2>
            <p>
              If you have any questions, requests, or concerns regarding this Privacy Policy or how
              your personal data is handled, please contact us at:
            </p>
            <div className="rounded-xl border border-[#C9A7FF]/30 bg-[#16022F]/90 p-4 text-sm text-[#EFE7FF]">
              <p className="font-semibold text-[#FFC400]">Tillu Events Ltd.</p>
              <p>{SITE_CONFIG.addresses[0].line}, United Kingdom</p>
              <p>
                Email:{" "}
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="font-semibold text-[#FFC400] underline"
                >
                  {SITE_CONFIG.email}
                </a>
              </p>
              <p>Phone: {SITE_CONFIG.phone}</p>
            </div>
          </section>

          <section className="space-y-3 pt-2 border-t border-[#C9A7FF]/25">
            <h2 className="font-heading text-base font-bold uppercase tracking-wide text-[#1E0A3C]">
              Additional Information for EU and UK Residents
            </h2>
            <p>
              For residents of the European Economic Area (EEA) and the United Kingdom, Tillu Events
              Ltd. acts as the data controller for account and website data, and as a data
              processor on behalf of event organizers for event-specific attendee data.
            </p>
            <p>
              We process personal data under lawful bases including performance of a contract,
              legitimate business interests (such as platform security and analytics), compliance
              with legal obligations, and your explicit consent where applicable. You retain full
              rights under UK GDPR and EU GDPR to access, rectify, port, restrict, or erase your
              personal data, as well as the right to lodge a complaint with your local supervisory
              authority.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
