import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { AnimatedHeading } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Software License Agreement and Terms of Use governing access to the Tillu Event Management platform.",
};

export default function TermsOfUsePage() {
  return (
    <div className="relative isolate overflow-hidden py-12 md:py-16">
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <AnimatedHeading
          as="h1"
          className="font-heading text-3xl sm:text-4xl font-bold text-[#FFC400]"
        >
          Terms of use
        </AnimatedHeading>

        <div className="tillu-card-cosmic mt-8 space-y-6 rounded-3xl p-6 sm:p-10 text-sm leading-relaxed text-[#E4D7FF] [&_h2]:text-[#FFC400] [&_h3]:text-[#F3D58A] [&_strong]:text-white">
          <section className="space-y-3">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wide text-[#FFC400] underline underline-offset-4">
              Software License Agreement
            </h2>
            <p>
              This AGREEMENT is made effective on the date of the purchase or subscription of the
              software between Geecon Systems Pvt. Ltd., a company incorporated under the Companies
              Act, 1956 (hereinafter referred to as &ldquo;Licensor&rdquo;), and the purchaser or
              subscriber of the software/product (hereinafter referred to as &ldquo;Licensee&rdquo;).
            </p>
            <h3 className="font-semibold text-[#1E0A3C] underline underline-offset-4">
              Agreement
            </h3>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">1. Definitions.</h2>
            <p>
              As used in this Agreement, the following capitalized terms shall have the definitions
              set forth below:
            </p>
            <p>
              <strong>&ldquo;Derivative Works&rdquo;</strong> means works developed by Licensee, its
              officers, agents, contractors or employees, which are based upon, in whole or in part,
              the Source Code and/or the Documentation and may also be based upon and/or incorporate
              one or more other pre-existing works of the Licensor. Derivative Works may be any
              improvement, revision, modification, translation (including compilation or
              recapitulation by computer), abridgment, condensation, expansion, or any other form in
              which such a pre-existing work may be recast, transformed, or adapted.
            </p>
            <p>
              <strong>&ldquo;Documentation&rdquo;</strong> means written, printed or otherwise
              recorded or stored (digital or paper) material relating to the Software and/or Source
              Code, including technical specifications and instructions for its use including
              Software/Source Code annotations and other descriptions of the principles of its
              operation and instructions for its use.
            </p>
            <p>
              <strong>&ldquo;Improvements&rdquo;</strong> shall mean, with respect to the Software,
              all modifications and changes made, developed, acquired or conceived after the date
              hereof and during the entire term of this Agreement.
            </p>
            <p>
              <strong>&ldquo;Source Code&rdquo;</strong> is the computer programming source code form
              of the Software in the form maintained by the Licensor, and includes all non-third-party
              executables, libraries, components, and Documentation created or used in the creation,
              development, maintenance, and support of the Software, error corrections and revisions
              thereto provided by Licensor, in whole or in part.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              2. Software License.
            </h2>
            <p>
              <strong>(a) Grant of License.</strong> For the consideration set forth below, Licensor
              hereby grants to Licensee, and Licensee hereby accepts, the worldwide, non-exclusive,
              perpetual, royalty-free rights and licenses set forth below:
            </p>
            <p className="pl-4">
              (i) The right and license to use and incorporate the software, in whole or in part,
              to develop its website/mobile app on one domain only, solely for the own personal or
              business use of the Licensee. However, the Licensee does not authorize the Licensee
              to compile, copy or distribute the said Software or its Derivative Works.
            </p>
            <p className="pl-4">
              (ii) The right and license does not authorize the Licensee to share any backup or
              archival copies of the Software and/or the Source Code and Documentation on any public
              internet space including GitHub, StackOverflow, etc. The Licensee must ensure that the
              backups are not accessible to any other person and must prevent copying or use of
              source code by any unauthorized persons.
            </p>
            <p className="pl-4">
              (iii) The right and license does not authorize the Licensee to migrate the domain
              license to another domain without prior authorization.
            </p>
            <p>
              <strong>(b) Scope: Rights and Responsibilities.</strong>
            </p>
            <p className="pl-4">(i) Licensor shall enable the Licensee to install one complete copy of the Software.</p>
            <p className="pl-4">
              (ii) The Software is intended for the sole use of the Licensee in development of its
              own website/mobile app.
            </p>
            <p className="pl-4">
              (iii) Licensee does not have the right to hand over, sell, distribute, sub-license,
              rent, lease or lend any portion of the Software or Documentation, whether modified or
              unmodified, to anyone. Licensee should not place the Software on a server so that it
              becomes accessible via a public network such as the Internet for distribution purposes.
            </p>
            <p className="pl-4">
              (iv) Licensee cannot allow any third party development agency to customize the software
              without authorization. Licensee is not authorized to release the Source Code,
              Derivative Work source code and/or Documentation to any third party.
            </p>
            <p>
              <strong>(c) Ownership.</strong> All right, title, copyright, and interest in the
              Software, Source Code, Software Modifications, Error Corrections, and Derivative Works
              shall remain the property of Licensor.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">3. Consideration.</h2>
            <p>
              (a) Licensee shall pay to Licensor the amount as mentioned in the initial agreement as
              a one-time, upfront fee or subscription fee in consideration for the licenses and rights
              granted hereunder (the &ldquo;License Fee&rdquo;).
            </p>
            <p>
              (b) Once paid, the License Fees shall be non-refundable. The Licensee has fully
              satisfied itself about the Software and has seen the demonstration before placing the
              order.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              4. Representations and Warranties.
            </h2>
            <p>
              (a) Each of the parties represents and warrants to the other that it is a legal entity
              duly organized, validly existing and in good standing, and has the power and authority
              to execute, deliver and perform this Agreement.
            </p>
            <p>
              (b) Licensor warrants that, at the time of purchase of the Software, the Software will
              function materially as set forth in the website or published functionality provided by
              Licensor to customers and potential customers.
            </p>
            <p>
              (c) Licensor represents and warrants that it is the exclusive owner of all copyright
              and intellectual property in the Software (including the Source Code) and has good and
              marketable title to the Software.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">5. Term.</h2>
            <p>
              (a) Subject to Licensee&apos;s payment obligations, this Agreement shall commence on
              the date of making payment of the Software by the Licensee to the Licensor, and shall
              continue until terminated by either party.
            </p>
            <p>
              (b) The Licensor retains the right to terminate the license at any time if the Licensee
              is not abiding by any of the terms of the Agreement.
            </p>
            <p>(c) Survival: In the event this Agreement is terminated for any reason, Sections 2(c), 6, and 7 shall survive.</p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              6. Indemnification
            </h2>
            <p>
              The Licensee releases the Licensor from, and agrees to indemnify, defend and hold
              harmless the Licensor (and its officers, directors, employees, agents and Affiliates)
              against any claim, loss, damage, settlement, cost, taxes, expense or other liability
              arising from or related to any actual or alleged breach of any obligations in this
              Agreement or any claim for actual or alleged infringement of third-party rights caused
              by Licensee&apos;s unauthorized use.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              7. Limitation of Liability
            </h2>
            <p>
              The Licensor will not be liable for any direct, indirect, incidental, special,
              consequential or exemplary damages, including but not limited to damages for loss of
              profits, goodwill, use, data or other intangible losses arising out of or in connection
              with this Agreement, and the total aggregate liability of the Licensor will not exceed
              the total amounts received by the Licensor from the Licensee in connection with the
              Software.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">8. Force Majeure</h2>
            <p>
              The Licensor will not be liable for any delay or failure to perform any of its
              obligations under this Agreement by reasons, events or other matters beyond its
              reasonable control.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              9. Relationship of Parties
            </h2>
            <p>
              The Licensor and Licensee are independent legal entities, and nothing in this
              Agreement will be construed to create a partnership, joint venture, association of
              persons, agency, franchise, sales representative, or employment relationship between
              the parties.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">10. Modification</h2>
            <p>
              The Licensor may amend any of the terms and conditions contained in this Agreement at
              any time and solely at its discretion. Continued use of the Software after posting of
              any changes by the Licensor will constitute acceptance of such changes or
              modifications.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">
              11. Miscellaneous.
            </h2>
            <p>
              (a) General Provisions: This Agreement shall be governed by and construed and enforced
              in accordance with the laws of India, and the courts at Mumbai, India shall have
              jurisdiction over disputes arising hereunder.
            </p>
            <p>
              (b) Assignment: Licensee cannot assign, pledge or otherwise transfer this Agreement or
              any of its obligations hereunder without the prior written consent of Licensor.
            </p>
            <p>(c) Notices: All communications shall be sent to the following addresses:</p>
            <div className="rounded-xl border border-[#C9A7FF]/30 bg-[#16022F]/90 p-4 text-sm space-y-1">
              <p className="font-semibold text-[#FFC400]">If to Geecon Systems Pvt. Ltd.:</p>
              <p>Geecon Systems Pvt. Ltd.</p>
              <p>{SITE_CONFIG.addresses[2].line}, Maharashtra</p>
              <p className="pt-1 text-xs text-[#DFD2FF]">
                UK Contact: {SITE_CONFIG.addresses[0].line}, United Kingdom ({SITE_CONFIG.email})
              </p>
            </div>
            <p>
              (d) Severability: If any provision hereof becomes unenforceable, the remaining
              provisions shall remain in full force and effect.
            </p>
            <p>
              (e) By purchasing or using the Software, the Licensee acknowledges that it has read
              this Agreement and agrees to the terms and conditions herein.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-base font-bold text-[#1E0A3C]">12. Arbitration</h2>
            <p>
              If any dispute arises between the Licensor and the Licensee at any time in connection
              with the validity, interpretation, implementation or alleged breach of any provision
              of this Agreement, the same shall be referred to a sole Arbitrator appointed
              exclusively by the Licensor, with the place of arbitration in Mumbai, India in
              accordance with the Arbitration &amp; Conciliation Act, 1996.
            </p>
            <p className="pt-2 font-semibold text-[#1E0A3C]">
              This document is an electronic record in terms of the Information Technology Act,
              2000 and the amended provisions pertaining to electronic records in various statutes.
              This electronic record is generated by a computer system and does not require any
              physical or digital signatures.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
