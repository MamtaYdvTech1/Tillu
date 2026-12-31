"use client";

import { Fragment, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

export type RevealDirection = "up" | "down" | "left" | "right" | "zoom" | "none";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getHiddenOffset(direction: RevealDirection, distance: number) {
    const capped = Math.min(distance, 22);
    switch (direction) {
        case "up":
            return { opacity: 1, y: capped };
        case "down":
            return { opacity: 1, y: -capped };
        case "left":
            return { opacity: 1, x: capped };
        case "right":
            return { opacity: 1, x: -capped };
        case "zoom":
            return { opacity: 1, scale: 0.97, y: 10 };
        case "none":
        default:
            return { opacity: 1 };
    }
}

function canObserveViewport() {
    return typeof window === "undefined" || typeof IntersectionObserver !== "undefined";
}

export function ScrollReveal({
    children,
    className,
    direction = "up",
    delay = 0,
    duration = 0.38,
    distance = 20,
    once = true,
    amount = "some",
}: {
    children: ReactNode;
    className?: string;
    direction?: RevealDirection;
    delay?: number;
    duration?: number;
    distance?: number;
    once?: boolean;
    amount?: "some" | "all" | number;
}) {
    if (!canObserveViewport()) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            initial={getHiddenOffset(direction, distance)}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={{ once, amount }}
            transition={{ duration, delay, ease: EASE_SMOOTH }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

const staggerContainerVariants: Variants = {
    hidden: {},
    visible: (staggerDelay: number) => ({
        transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.04,
        },
    }),
};

const staggerItemVariants: Variants = {
    hidden: { opacity: 1, y: 16, scale: 0.97 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.38,
            ease: EASE_SMOOTH,
        },
    },
};

export function StaggerRevealGroup({
    children,
    className,
    staggerDelay = 0.12,
    once = true,
}: {
    children: ReactNode;
    className?: string;
    staggerDelay?: number;
    once?: boolean;
}) {
    if (!canObserveViewport()) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            variants={staggerContainerVariants}
            custom={staggerDelay}
            initial="hidden"
            whileInView="visible"
            viewport={{ once, amount: "some" }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function StaggerRevealItem({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    if (!canObserveViewport()) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div variants={staggerItemVariants} className={className}>
            {children}
        </motion.div>
    );
}

export function AnimatedHeading({
    children,
    as = "h2",
    id,
    className = "",
    delay = 0,
}: {
    children: ReactNode;
    as?: "h1" | "h2" | "h3";
    id?: string;
    className?: string;
    delay?: number;
}) {
    const prefersReduced = useReducedMotion();
    const Tag = as;

    if (!canObserveViewport()) {
        return (
            <Tag id={id} className={className}>
                {children}
            </Tag>
        );
    }

    if (typeof children === "string") {
        const words = children.trim().split(/\s+/);
        const MotionTag =
            as === "h1" ? motion.h1 : as === "h3" ? motion.h3 : motion.h2;

        return (
            <MotionTag
                id={id}
                className={className}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: "some" }}
                variants={{
                    hidden: {},
                    visible: {
                        transition: {
                            staggerChildren: prefersReduced ? 0 : 0.042,
                            delayChildren: prefersReduced ? 0 : delay,
                        },
                    },
                }}
            >
                {words.map((word, idx) => (
                    <Fragment key={`${word}-${idx}`}>
                        <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
                            <motion.span
                                className="inline-block"
                                variants={{
                                    hidden: prefersReduced
                                        ? { opacity: 1, y: "0%" }
                                        : { opacity: 0.12, y: "-108%" },
                                    visible: {
                                        opacity: 1,
                                        y: "0%",
                                        transition: {
                                            duration: prefersReduced ? 0 : 0.48,
                                            ease: EASE_SMOOTH,
                                        },
                                    },
                                }}
                            >
                                {word}
                            </motion.span>
                        </span>
                        {idx < words.length - 1 ? " " : ""}
                    </Fragment>
                ))}
            </MotionTag>
        );
    }

    const MotionTag = as === "h1" ? motion.h1 : as === "h3" ? motion.h3 : motion.h2;

    return (
        <MotionTag
            id={id}
            className={className}
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0.25, y: -16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: prefersReduced ? 0 : 0.44, delay, ease: EASE_SMOOTH }}
        >
            {children}
        </MotionTag>
    );
}

export function AnimatedText({
    children,
    className = "",
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
}) {
    const prefersReduced = useReducedMotion();

    if (!canObserveViewport()) {
        return <p className={className}>{children}</p>;
    }

    return (
        <motion.p
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0.35, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: prefersReduced ? 0 : 0.42, delay, ease: EASE_SMOOTH }}
            className={className}
        >
            {children}
        </motion.p>
    );
}
