"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  AnimatedGlow,
  CursorSpotlight,
  GentleFloat,
  MagneticButton,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  DoorOpen,
  Layers,
  MapPin,
  FolderKanban,
  CalendarDays,
  Sparkles,
  Send,
  Plus,
} from "lucide-react";

const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FeatureTabItem {
  id: string;
  anchorAliases: string[];
  label: string;
  title: string;
  description: string;
  bgClass: string;
}

const FEATURE_TABS: FeatureTabItem[] = [
  {
    id: "virtual-environment",
    anchorAliases: ["virtual-environment", "sponsorships"],
    label: "3D Environment",
    title: "3D Environment",
    description:
      "Find qualified leads and reach out to a bigger audience by showcasing your products virtually. Engaging your customers with powerful interactive options.",
    bgClass: "tillu-card-cosmic border-[#8060C9]/30",
  },
  {
    id: "webinars",
    anchorAliases: ["webinars", "chat-poll-qa"],
    label: "Chat, Poll and Q&A",
    title: "Chat, Poll & Q&A",
    description:
      "Build conversations and make your event more interactive with chat options, video and voice calls. Keep your audience engaged with interesting Polls and Q&As.",
    bgClass: "tillu-card-cosmic border-[#D8B978]/30",
  },
  {
    id: "dynamic-agenda",
    anchorAliases: ["dynamic-agenda"],
    label: "Dynamic Agenda",
    title: "Dynamic Agenda",
    description:
      "Last minute changes? Don't worry. On tillu, you can edit your event agenda during the event (all real-time).",
    bgClass: "tillu-card-cosmic border-[#8060C9]/30",
  },
  {
    id: "networking",
    anchorAliases: ["networking"],
    label: "Networking Zone",
    title: "Networking Zone",
    description:
      "Join different chat groups, based on trends or interests and build new connections. To improve this experience, we are working on AI and ML based Networking zones",
    bgClass: "tillu-card-cosmic border-[#D8B978]/30",
  },
  {
    id: "private-meetings",
    anchorAliases: ["private-meetings"],
    label: "Private Meetings Rooms",
    title: "Private Meeting Rooms",
    description:
      "Attendees can pre-book meetings with speakers, sponsors or exhibitors and interact with them in their personal meeting rooms. These meeting rooms can be made private or public, based on preferences.",
    bgClass: "tillu-card-cosmic border-[#8060C9]/30",
  },
  {
    id: "voice-video-call",
    anchorAliases: ["voice-video-call"],
    label: "Voice & Video Call",
    title: "Voice & Video Call",
    description:
      "Create interactive lobbies with brand videos, agenda, downloadable publications, help chat and guide your attendees about your virtual event.",
    bgClass: "tillu-card-cosmic border-[#D8B978]/30",
  },
  {
    id: "easy-navigation",
    anchorAliases: ["easy-navigation"],
    label: "Easy Navigation",
    title: "Easy Navigation",
    description:
      "Tillu supports 3 types of registration - open, on-the-spot and validated. Just customise the registration form fields and get the data you require.",
    bgClass: "tillu-card-cosmic border-[#8060C9]/30",
  },
];

const SIDEBAR_STEPS = [
  { label: "Event Summary", icon: LayoutDashboard },
  { label: "Configure Lobby", icon: DoorOpen },
  { label: "Configure Child", icon: Layers },
  { label: "Configure Spots", icon: MapPin },
  { label: "Configure Assets", icon: FolderKanban },
  { label: "Configure Agenda", icon: CalendarDays },
  { label: "Enter Show", icon: Sparkles },
];

function FeatureVisual({ tabId, reducedMotion }: { tabId: string; reducedMotion: boolean }) {
  switch (tabId) {
    case "virtual-environment":
      return (
        <div className="relative mx-auto flex max-w-[440px] items-center justify-center py-2 sm:pl-12">
          {/* Left Floating Organizer Sidebar */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -24, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: EASE_CINEMATIC }}
            className="hidden sm:block absolute left-0 top-4 z-20 w-36 rounded-xl border border-[#FFC400]/35 bg-[#1B0338]/95 p-2.5 shadow-[0_14px_34px_rgba(10,1,24,0.5)] backdrop-blur-md"
          >
            <div className="mb-2 flex items-center gap-1.5 border-b border-[#C9A7FF]/20 pb-1.5">
              <span className="h-5 w-5 shrink-0 rounded-full bg-[#FFC400]" aria-hidden="true" />
              <span className="h-3.5 flex-1 rounded-sm bg-[#351064]" aria-hidden="true" />
            </div>
            <ul className="space-y-1">
              {SIDEBAR_STEPS.map((step, sIdx) => {
                const StepIcon = step.icon;
                return (
                  <motion.li
                    key={step.label}
                    initial={reducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28, delay: 0.18 + sIdx * 0.035, ease: EASE_CINEMATIC }}
                    className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[9.5px] font-medium text-[#DFD2FF]"
                  >
                    <StepIcon className="h-2.5 w-2.5 shrink-0 text-[#FFC400]" aria-hidden="true" />
                    <span className="truncate">{step.label}</span>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>

          {/* Cosmic Purple Card + Overlapping 3D Hall Image */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.42, delay: 0.04, ease: EASE_CINEMATIC }}
            className="relative w-full rounded-2xl border border-[#C9A7FF]/30 bg-[#1B0338]/92 p-3.5 sm:p-4 sm:pl-24 shadow-[0_14px_38px_rgba(10,1,24,0.45)]"
          >
            <div className="relative overflow-hidden rounded-xl border border-[#FFC400]/35 shadow-md sm:-mr-6">
              <Image
                src="/images/venue-exhibit-preview.png"
                alt="3D Environment preview"
                width={800}
                height={480}
                priority
                className="aspect-[16/10] w-full object-cover block transition-transform duration-700 hover:scale-[1.04]"
              />
              <div
                className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-2"
                aria-hidden="true"
              >
                {[0, 1, 2, 3, 4].map((dot) => (
                  <span
                    key={dot}
                    className="h-3 w-3 rounded-full bg-[#FFC400]/90 shadow-xs"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      );

    case "webinars":
      return (
        <div className="relative mx-auto flex max-w-[440px] items-center justify-center py-2 sm:pr-14">
          {/* Main Poll Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
            className="relative w-full max-w-[290px] rounded-xl border border-[#C9A7FF]/30 bg-[#1B0338]/95 p-4 shadow-[0_14px_38px_rgba(10,1,24,0.48)]"
          >
            <div className="h-3.5 w-3/4 rounded-md bg-[#3B0A78]" />

            {/* Floating Question Card */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.12, ease: EASE_CINEMATIC }}
              className="mt-2.5 -ml-6 w-[102%] rounded-lg border border-[#FFC400]/45 bg-[#2A0658] px-3.5 py-2 shadow-[0_8px_22px_rgba(10,1,24,0.45)]"
            >
              <p className="text-xs font-bold text-[#FFC400]">Question 1 ?</p>
            </motion.div>

            <div className="mt-3.5 space-y-1.5">
              {[
                { key: "A", label: "Option 1" },
                { key: "B", label: "Option 2" },
                { key: "C", label: "Option 3" },
              ].map((opt, idx) => (
                <motion.div
                  key={opt.key}
                  initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.16 + idx * 0.06, ease: EASE_CINEMATIC }}
                  className="flex items-center gap-2.5 rounded-md border border-[#C9A7FF]/20 bg-[#26054F] px-3 py-1.5"
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFC400] text-[10px] font-bold text-[#1A0338]">
                    {opt.key}
                  </span>
                  <span className="text-[11px] font-medium text-[#EFE7FF]">{opt.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Overlapping Chat Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 24, y: -12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.42, delay: 0.16, ease: EASE_CINEMATIC }}
            className="hidden sm:block absolute right-1 top-2 z-10 w-44 rounded-xl border border-[#FFC400]/35 bg-[#1B0338]/95 p-3 shadow-[0_16px_40px_rgba(10,1,24,0.52)]"
          >
            <div className="flex items-center gap-1.5 pb-2">
              <span className="h-5 w-5 shrink-0 rounded-full bg-[#FFC400]" aria-hidden="true" />
              <span className="h-3 flex-1 rounded-sm bg-[#351064]" aria-hidden="true" />
            </div>
            <div className="mt-1.5 space-y-1 text-[10px]">
              <div className="w-fit rounded-lg bg-[#FFC400]/20 border border-[#FFC400]/35 px-2 py-1 text-[#FFE484]">
                hello, welcome to group
              </div>
              <div className="w-fit rounded-lg bg-[#FFC400]/20 px-2 py-0.5 text-xs leading-none">
                👋
              </div>
              <div className="ml-auto w-fit rounded-lg bg-[#3B0B78] px-2 py-1 text-[#EFE7FF]">
                Thank you so much
              </div>
              <div className="ml-auto w-fit rounded-lg bg-[#3B0B78] px-2 py-0.5 text-xs leading-none">
                🙏
              </div>
            </div>
            <div className="mt-2.5 rounded-md border border-[#C9A7FF]/25 bg-[#140229] px-2 py-1 text-[9.5px] text-[#B9A4E8]">
              Type message
            </div>
          </motion.div>
        </div>
      );

    case "dynamic-agenda":
      return (
        <div className="relative mx-auto flex max-w-[440px] items-center justify-center sm:pl-14">
          {/* Overlapping Left Configurator Sidebar */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.42, delay: 0.14, ease: EASE_CINEMATIC }}
            className="hidden sm:block absolute left-0 top-1/2 -translate-y-1/2 z-10 w-36 rounded-xl border border-[#FFC400]/35 bg-[#1B0338]/95 p-2.5 shadow-[0_14px_34px_rgba(10,1,24,0.5)]"
          >
            <div className="mb-2 flex items-center gap-1.5 border-b border-[#C9A7FF]/20 pb-1.5">
              <span className="h-5 w-5 shrink-0 rounded-full bg-[#FFC400]" aria-hidden="true" />
              <span className="h-3.5 flex-1 rounded-sm bg-[#351064]" aria-hidden="true" />
            </div>
            <ul className="space-y-1">
              {SIDEBAR_STEPS.map((step) => {
                const StepIcon = step.icon;
                const isAgenda = step.label === "Configure Agenda";
                return (
                  <li
                    key={step.label}
                    className={`flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[9.5px] ${
                      isAgenda
                        ? "bg-[#FFC400] font-semibold text-[#1A0338]"
                        : "text-[#DFD2FF]"
                    }`}
                  >
                    <StepIcon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{step.label}</span>
                  </li>
                );
              })}
            </ul>
          </motion.div>

          {/* Main Agenda Form Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.04, ease: EASE_CINEMATIC }}
            className="relative w-full rounded-xl border border-[#C9A7FF]/30 bg-[#1B0338]/95 p-5 sm:p-6 sm:pl-24 shadow-[0_14px_38px_rgba(10,1,24,0.48)]"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#FFC400]">Agenda</h3>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#FFC400] px-2.5 py-1 text-[10px] font-bold text-[#1A0338] shadow-xs">
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add new field
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="relative rounded-md border border-[#FFC400]/65 px-3 py-1.5">
                <span className="absolute -top-2 left-2.5 bg-[#1B0338] px-1 text-[9.5px] text-[#FFC400]">
                  Agenda Name
                </span>
                <p className="text-xs font-medium text-white">Event 1</p>
              </div>

              <div className="flex items-center justify-between rounded-md border border-[#C9A7FF]/35 px-3 py-1.5 text-xs text-[#EFE7FF]">
                <span>Select Agency Type</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#FFC400]" aria-hidden="true" />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <span className="inline-flex min-w-[74px] items-center justify-center rounded-md bg-[#FFC400] px-3.5 py-1.5 text-xs font-bold text-[#1A0338]">
                  Save
                </span>
                <span className="inline-flex min-w-[74px] items-center justify-center rounded-md border border-[#C9A7FF]/35 bg-[#2A0557] px-3.5 py-1.5 text-xs font-medium text-[#EFE7FF]">
                  Cancel
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      );

    case "networking":
      return (
        <div className="relative mx-auto flex max-w-[420px] items-center justify-center py-2">
          {/* Background secondary chat card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 26, y: -12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.42, delay: 0.16, ease: EASE_CINEMATIC }}
            className="hidden sm:block absolute right-2 top-4 w-48 rounded-2xl border border-[#C9A7FF]/30 bg-[#1B0338]/90 p-3.5 shadow-md"
          >
            <div className="flex items-center gap-2 border-b border-[#C9A7FF]/20 pb-2">
              <span className="h-5 w-5 rounded-full bg-[#3B0A78]" />
              <span className="h-2 w-20 rounded-full bg-[#4B1391]" />
            </div>
            <div className="mt-3 space-y-2">
              <div className="h-5 w-3/4 rounded-lg bg-[#FFC400]/20" />
              <div className="ml-auto h-5 w-2/3 rounded-lg bg-[#3B0B78]" />
              <div className="h-5 w-1/2 rounded-lg bg-[#FFC400]/20" />
            </div>
            <div className="mt-4 flex justify-end border-t border-[#C9A7FF]/20 pt-1.5">
              <Send className="h-2.5 w-2.5 text-[#FFC400]" aria-hidden="true" />
            </div>
          </motion.div>

          {/* Primary foreground chat card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
            className="relative z-10 w-64 sm:w-72 rounded-2xl border border-[#FFC400]/35 bg-[#1B0338]/95 p-4 shadow-[0_18px_44px_rgba(10,1,24,0.5)] sm:-translate-x-8"
          >
            <div className="flex items-center gap-2 border-b border-[#C9A7FF]/20 pb-2.5">
              <span className="h-6 w-6 rounded-full bg-[#FFC400]" aria-hidden="true" />
              <div className="h-3.5 flex-1 rounded-sm bg-[#351064]" />
            </div>

            <div className="mt-3 space-y-2 text-[11px]">
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.14, ease: EASE_CINEMATIC }}
                className="w-fit rounded-xl border border-[#FFC400]/35 bg-[#FFC400]/20 px-3 py-1.5 text-[#FFE484] font-medium"
              >
                hello, welcome to group
              </motion.div>
              <div className="w-fit rounded-xl bg-[#FFC400]/20 px-2.5 py-1 text-sm leading-none">
                👋
              </div>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.22, ease: EASE_CINEMATIC }}
                className="ml-auto w-fit rounded-xl bg-[#3B0B78] px-3 py-1.5 text-[#EFE7FF] font-medium"
              >
                Thank you so much
              </motion.div>
              <div className="ml-auto w-fit rounded-xl bg-[#3B0B78] px-2.5 py-1 text-sm leading-none">
                🙏
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg border border-[#C9A7FF]/25 bg-[#140229] px-2.5 py-1.5 text-[10.5px] text-[#B9A4E8]">
              <span>Type message</span>
              <Send className="h-3 w-3 text-[#FFC400]" aria-hidden="true" />
            </div>
          </motion.div>
        </div>
      );

    case "private-meetings":
      return (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.93 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.44, ease: EASE_CINEMATIC }}
          className="mx-auto flex max-w-[430px] items-center justify-center rounded-2xl border border-[#C9A7FF]/25 bg-[#16022E]/80 p-3 shadow-[0_14px_38px_rgba(10,1,24,0.45)]"
        >
          <Image
            src="/images/feature-private-meeting-rooms.png"
            alt="Private Meeting Rooms interface preview"
            width={710}
            height={480}
            className="max-h-[280px] w-auto rounded-xl object-contain transition-transform duration-500 hover:scale-[1.03]"
          />
        </motion.div>
      );

    case "voice-video-call":
      return (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.93 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.44, ease: EASE_CINEMATIC }}
          className="mx-auto flex max-w-[430px] items-center justify-center rounded-2xl border border-[#C9A7FF]/25 bg-[#16022E]/80 p-3 shadow-[0_14px_38px_rgba(10,1,24,0.45)]"
        >
          <Image
            src="/images/feature-voice-video-call.png"
            alt="Voice and Video Call interface preview"
            width={754}
            height={522}
            className="max-h-[280px] w-auto rounded-xl object-contain transition-transform duration-500 hover:scale-[1.03]"
          />
        </motion.div>
      );

    case "easy-navigation":
    default:
      return (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
          className="relative mx-auto max-w-[380px] rounded-xl border border-[#C9A7FF]/30 bg-[#1B0338]/95 p-5 sm:p-6 shadow-[0_14px_38px_rgba(10,1,24,0.48)]"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#FFC400]">Registration form</h3>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#FFC400] px-2.5 py-1 text-[10px] font-bold text-[#1A0338] shadow-xs sm:-mr-8">
              <Plus className="h-3 w-3" aria-hidden="true" />
              Add new field
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="relative rounded-md border border-[#FFC400]/65 px-3 py-1.5">
              <span className="absolute -top-2 left-2.5 bg-[#1B0338] px-1 text-[9.5px] text-[#FFC400]">
                Username
              </span>
              <p className="text-xs font-medium text-white">John Lorem</p>
            </div>

            <div className="rounded-md border border-[#C9A7FF]/35 px-3 py-1.5 text-xs text-[#DFD2FF]">
              Email
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-md border border-[#C9A7FF]/35 px-3 py-1.5 text-xs text-[#DFD2FF]">
                Password
              </div>
              <div className="rounded-md border border-[#C9A7FF]/35 px-3 py-1.5 text-xs text-[#DFD2FF]">
                Confirm Password
              </div>
            </div>

            <div className="rounded-md border border-[#C9A7FF]/35 px-3 py-1.5 text-xs text-[#DFD2FF]">
              Address
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <span className="inline-flex min-w-[74px] items-center justify-center rounded-md bg-[#FFC400] px-3.5 py-1.5 text-xs font-bold text-[#1A0338]">
                Save
              </span>
              <span className="inline-flex min-w-[74px] items-center justify-center rounded-md border border-[#C9A7FF]/35 bg-[#2A0557] px-3.5 py-1.5 text-xs font-medium text-[#EFE7FF]">
                Cancel
              </span>
            </div>
          </div>
        </motion.div>
      );
  }
}

export function FeaturesShowcaseClient() {
  const prefersReduced = useReducedMotion() ?? false;
  const [[activeIndex, direction], setTabState] = useState<[number, number]>([0, 1]);
  const activeTab = FEATURE_TABS[activeIndex] ?? FEATURE_TABS[0];

  const selectIndex = (nextIdx: number, explicitDir?: number) => {
    const wrapped = (nextIdx + FEATURE_TABS.length) % FEATURE_TABS.length;
    setTabState(([prev]) => {
      const dir = explicitDir ?? (wrapped >= prev ? 1 : -1);
      return [wrapped, dir];
    });
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (!hash) return;
    const matchedIdx = FEATURE_TABS.findIndex(
      (tab) => tab.id === hash || tab.anchorAliases.includes(hash)
    );
    if (matchedIdx !== -1) {
      Promise.resolve().then(() => setTabState([matchedIdx, 1]));
    }
  }, []);

  const handlePrev = () => selectIndex(activeIndex - 1, -1);
  const handleNext = () => selectIndex(activeIndex + 1, 1);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    }
  };

  return (
    <>
      {/* Hidden anchor targets for deep links from homepage */}
      <span id="virtual-environment" className="sr-only" />
      <span id="sponsorships" className="sr-only" />
      <span id="webinars" className="sr-only" />
      <span id="networking" className="sr-only" />

      {/* Luxury Royal Purple 7-Tab Bar + Aligned Feature Showcase */}
      <section className="tillu-bg-features relative isolate overflow-hidden pt-6 pb-8 md:pb-10">
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Platform feature categories"
            onKeyDown={handleTabKeyDown}
            className="tillu-preserve-dark flex w-full flex-wrap lg:flex-nowrap items-center justify-center lg:justify-between gap-x-1.5 gap-y-2 rounded-2xl border border-[#D8B978]/20 bg-gradient-to-r from-[#210B42]/92 via-[#32105E]/95 to-[#210B42]/92 px-3 py-3 sm:px-5 sm:py-3.5 backdrop-blur-md shadow-[0_12px_34px_rgba(5,6,18,0.45)]"
          >
            {FEATURE_TABS.map((tab, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <motion.button
                  key={tab.id}
                  id={`feature-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`feature-panel-${tab.id}`}
                  onClick={() => selectIndex(idx)}
                  whileHover={prefersReduced ? undefined : { y: -1.5 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className={`relative shrink-0 whitespace-nowrap rounded-xl px-2.5 xl:px-3.5 py-2 text-xs xl:text-[13px] font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] ${isSelected
                    ? "text-[#D8B978]"
                    : "text-[#F7F4FC] hover:text-[#F0DCA9]"
                    }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="features-active-pill"
                      transition={{ type: "spring", stiffness: 340, damping: 28 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl border border-[#D8B978]/35 bg-[#D8B978]/12"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  {isSelected && (
                    <motion.span
                      layoutId="features-active-underline"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#AA874B] via-[#D8B978] to-[#F0DCA9]"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Aligned Luxury Cosmic Showcase Container */}
          <CursorSpotlight color="rgba(216, 185, 120, 0.1)" radius={420}>
            <div
              id={`feature-panel-${activeTab.id}`}
              role="tabpanel"
              aria-labelledby={`feature-tab-${activeTab.id}`}
              className={`relative mt-7 sm:mt-8 flex min-h-[430px] sm:min-h-[470px] items-center overflow-hidden rounded-3xl transition-colors duration-300 ${activeTab.bgClass} px-5 py-12 sm:px-10 sm:py-16 lg:px-20 lg:py-16`}
            >
              <div
                aria-hidden="true"
                className="line-shimmer pointer-events-none absolute top-0 left-0 z-10 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#D8B978] to-[#BBA6EF]"
              />
              <div
                aria-hidden="true"
                className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,black,transparent)]"
              />

              {/* Flanked Desktop Left & Right Showcase Arrows */}
              <div className="hidden lg:block absolute left-4 top-1/2 -translate-y-1/2 z-30">
                <MagneticButton strength={5} hoverScale={1.08}>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous feature"
                    className="tillu-preserve-dark inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#1B0338]/85 text-[#F0DCA9] shadow-lg backdrop-blur-md transition-all hover:border-[#D8B978] hover:bg-[#32105E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                </MagneticButton>
              </div>

              <div className="hidden lg:block absolute right-4 top-1/2 -translate-y-1/2 z-30">
                <AnimatedGlow color="gold">
                  <MagneticButton strength={5} hoverScale={1.08}>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next feature"
                      className="tillu-shimmer-btn btn-champagne-gold inline-flex h-11 w-11 items-center justify-center rounded-full text-[#08091F] shadow-lg transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </MagneticButton>
                </AnimatedGlow>
              </div>

              <div
                style={prefersReduced ? undefined : { perspective: 950 }}
                className="relative z-10 grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
              >
                {/* Left Column: Directional 3D Mockup / Image Entrance */}
                <motion.div
                  key={`visual-${activeTab.id}`}
                  initial={
                    prefersReduced
                      ? false
                      : {
                          opacity: 0,
                          x: direction * 46,
                          scale: 0.93,
                          rotateY: direction * -6,
                        }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1, rotateY: 0 }}
                  transition={{ duration: 0.44, ease: EASE_CINEMATIC }}
                  className="lg:col-span-6"
                >
                  <div className="tillu-preserve-dark relative mx-auto max-w-[440px]">
                    <GentleFloat amplitude={4} duration={5.2}>
                      <TiltCard liftY={-4} tiltStrength={4} glowColor="rgba(216, 185, 120, 0.18)" className="rounded-xl">
                        <FeatureVisual tabId={activeTab.id} reducedMotion={prefersReduced} />
                      </TiltCard>
                    </GentleFloat>
                  </div>
                </motion.div>

                {/* Right Column: Masked Top-Down Heading + Staggered Text + Step Controls */}
                <div className="lg:col-span-6">
                  <motion.div
                    key={`badge-${activeTab.id}`}
                    initial={prefersReduced ? false : { opacity: 0, y: -10, x: direction * 14 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    transition={{ duration: 0.34, ease: EASE_CINEMATIC }}
                    className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D8B978]/35 bg-[#D8B978]/10 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-[#D8B978]"
                  >
                    <span>
                      {String(activeIndex + 1).padStart(2, "0")} / {String(FEATURE_TABS.length).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTab.label}</span>
                  </motion.div>

                  <motion.div
                    key={`title-${activeTab.id}`}
                    initial={prefersReduced ? false : { opacity: 0, y: -20, x: direction * 18 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.04, ease: EASE_CINEMATIC }}
                  >
                    <h2 className="font-heading text-3xl sm:text-4xl md:text-[46px] font-bold tracking-tight text-[#D8B978]">
                      {activeTab.title}
                    </h2>
                  </motion.div>

                  <motion.p
                    key={`desc-${activeTab.id}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 16, x: direction * 12 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.1, ease: EASE_CINEMATIC }}
                    className="mt-4 max-w-xl text-sm sm:text-base md:text-[17px] leading-relaxed text-[#B8B6C8]"
                  >
                    {activeTab.description}
                  </motion.p>

                  {/* Interactive Prev / Progress Dots / Next Strip (Mobile + Desktop) */}
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous feature slide"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B978]/35 bg-[#210B42]/80 text-[#F0DCA9] transition-all hover:border-[#D8B978] hover:scale-105 cursor-pointer lg:hidden"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <div className="flex items-center gap-1.5" role="group" aria-label="Feature slides">
                      {FEATURE_TABS.map((dotTab, dotIdx) => {
                        const isActiveDot = dotIdx === activeIndex;
                        return (
                          <button
                            key={dotTab.id}
                            type="button"
                            aria-label={`Jump to ${dotTab.label}`}
                            aria-current={isActiveDot ? "step" : undefined}
                            onClick={() => selectIndex(dotIdx)}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                              isActiveDot
                                ? "w-7 bg-[#D8B978]"
                                : "w-2 bg-[#BBA6EF]/35 hover:bg-[#D8B978]/65"
                            }`}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next feature slide"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F0DCA9] via-[#D8B978] to-[#AA874B] text-[#08091F] transition-all hover:scale-105 cursor-pointer lg:hidden"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </CursorSpotlight>
        </div>
      </section>

      {/* Video Tour Section: Create a Virtual Event in just a few clicks! */}
      <section
        id="virtual-tour-video"
        className="tillu-bg-venue relative isolate overflow-hidden pt-4 pb-12 md:pt-4 md:pb-16 scroll-mt-20"
      >
        <div className="relative z-10 mx-auto w-[92%] sm:w-[86%] max-w-[1640px] text-center">
          <AnimatedHeading
            as="h2"
            className="mx-auto text-center font-heading text-2xl sm:text-3xl md:text-[36px] font-bold text-[#D8B978]"
          >
            Create a Virtual Event in just a few clicks!
          </AnimatedHeading>

          <ScrollReveal direction="zoom" delay={0.14} className="mt-10 md:mt-14">
            <TiltCard
              liftY={-7}
              tiltStrength={4.5}
              glowColor="rgba(216, 185, 120, 0.16)"
              className="rounded-2xl transition-shadow duration-300 hover:shadow-[0_28px_64px_rgba(50,16,94,0.32)]"
            >
              <div
                className="relative overflow-hidden rounded-2xl border border-[#D8B978]/25 bg-[#10102D] bg-cover bg-center shadow-[0_20px_50px_-15px_rgba(5,6,18,0.55)]"
                style={{ backgroundImage: "url('/images/hero-venue.jpg')" }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#16032C]/45"
                />
                <iframe
                  className="relative z-10 aspect-video w-full block"
                  src="https://www.youtube.com/embed/-qXNG-DwYjI?controls=1&rel=0&playsinline=1&modestbranding=1"
                  title="TILLU - VIRTUAL EXHIBITION & TRADE SHOW PLATFORM"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </TiltCard>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
