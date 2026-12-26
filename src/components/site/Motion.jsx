import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1];

/** Rises into place once, when it first comes into view. */
export function Reveal({ as = "div", delay = 0, y = 16, className, children, ...props }) {
  const calm = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={calm ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.5, delay, ease }}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** A heading whose words slide up from behind a line. Screen readers get the whole sentence. */
export function Words({ as: Tag = "h2", text, className, delay = 0, now = false }) {
  const calm = useReducedMotion();
  if (calm) return <Tag className={className}>{text}</Tag>;
    return (
    <Tag className={className} aria-label={text}>
      <motion.span aria-hidden="true" initial="off" {...(now ? { animate: "on" } : { whileInView: "on", viewport: { once: true, margin: "0px 0px -12% 0px" } })}>
        {text.split(" ").map((w, i) => (
          // The padding leaves room for Bangla vowel signs above and below the line.
          <span key={i} className="-my-[0.22em] inline-block overflow-hidden py-[0.22em] align-bottom">
            <motion.span
              className="inline-block whitespace-pre"
              variants={{ off: { y: "110%" }, on: { y: 0, transition: { duration: 0.55, delay: delay + i * 0.025, ease } } }}
            >
              {w + " "}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

export const Section = ({ className, ...props }) => <section className={cn("wrap pt-14 lg:pt-22", className)} {...props} />;
