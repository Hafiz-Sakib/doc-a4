import { motion } from "framer-motion";

/* Slim one-line footer (idea from the motionBrew reference): privacy note on the left,
   author credit on the right. The name is a link to the portfolio, with an underline that draws in on hover. */
export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="flex shrink-0 flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 pt-2 font-mono text-[10px] tracking-wide text-[var(--ink-soft)] sm:text-[11px]"
    >
      <span className="hidden items-center gap-1.5 sm:inline-flex">
        <svg viewBox="0 0 24 24" className="h-3 w-3 text-[var(--brass)]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        100% on-device
      </span>
      <span aria-hidden className="hidden h-[3px] w-[3px] rounded-full bg-[var(--line-hi)] sm:block" />
      <span className="inline-flex flex-wrap items-center justify-center gap-x-1">
        Built with
        <motion.span
          aria-label="love"
          role="img"
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="inline-block text-[12px] leading-none"
        >
          ❤️
        </motion.span>
        by
        <motion.a
          href="https://hsakib.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          whileHover="hover"
          whileTap={{ scale: 0.96 }}
          className="group relative inline-flex items-center gap-0.5 rounded font-semibold text-[var(--ink)] outline-none transition-colors hover:text-[var(--brass)] focus-visible:ring-2 focus-visible:ring-[var(--brass)]"
        >
          Mohammad Hafizur Rahman Sakib
          <motion.svg
            viewBox="0 0 24 24"
            className="h-2.5 w-2.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            variants={{ hover: { x: 1.5, y: -1.5 } }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <path d="M7 17 17 7" />
            <path d="M8 7h9v9" />
          </motion.svg>
          <span
            aria-hidden
            className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-[var(--brass)] transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
          />
        </motion.a>
      </span>
    </motion.footer>
  );
}
