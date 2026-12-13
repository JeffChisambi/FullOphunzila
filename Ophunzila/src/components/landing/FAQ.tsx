import { useState } from "react";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, SectionHeading } from "./ui";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Do I need to be in school to use Ophunzila?",
    a: "No. Ophunzila follows the Malawi MSCE syllabus, but anyone can study with us — learners finishing school, adults repeating exams, and people who left early and want another go. You choose the form level you want to work at.",
  },
  {
    q: "Which language is the AI tutor in?",
    a: "Both English and Chichewa. You can ask a question in either language and switch mid-conversation. The tutor will explain the same idea again in simpler words, with an example, if the first answer didn't land.",
  },
  {
    q: "How much time do I need each week?",
    a: "Most learners spend three to five hours a week. Lessons are short enough to finish on a phone in a queue or a break, and progress saves automatically so you can stop and come back without losing your place.",
  },
  {
    q: "Can I use Ophunzila without steady internet?",
    a: "Yes, with limits. Notes and downloadable lesson packs work offline once saved. Quizzes and the AI tutor need a connection — we keep those lightweight so they work on mobile data as well as WiFi.",
  },
  {
    q: "Where do I actually sit the exam?",
    a: "At an accredited, supervised exam centre. We currently run sittings in Lilongwe, Blantyre and Mzuzu, with Zomba opening next. Papers follow the Malawi National Examinations Board format and are professionally invigilated.",
  },
  {
    q: "What if I pay and it isn't for me?",
    a: "You can switch subjects free of charge during your first week, and cancel any time — plans are not locked in. If something goes wrong, write to support and a real person replies.",
  },
  {
    q: "Can my school or employer pay?",
    a: "Yes. The Schools plan covers bulk student accounts with a teacher dashboard and one invoice. Employers sponsoring a student can also pay directly — email us and we'll invoice you.",
  },
];

const FAQ = () => {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative scroll-mt-20 border-y border-[var(--line)] bg-[var(--paper-soft)] px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              index="09"
              eyebrow="FAQ"
              title={
                <>
                  Good
                  <br />
                  questions.
                </>
              }
              lede="Still unsure? Write to us and a real person replies within a day."
              action={
                <a href="mailto:hello@ophunzila.com" className="oph-link self-start">
                  Email us
                </a>
              }
            />
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-[var(--line)]">
              {faqs.map((f, i) => {
                const isOpen = open === i;
                return (
                  <div
                    key={f.q}
                    className="oph-accordion-item border-b border-[var(--line)]"
                    data-open={isOpen}
                  >
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      className="oph-accordion-trigger"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="oph-mono shrink-0 text-[var(--muted)]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "text-[1.0625rem] font-medium leading-snug transition-colors sm:text-[1.125rem]",
                            isOpen ? "text-[var(--tangerine-deep)]" : "text-[var(--ink)]",
                          )}
                        >
                          {f.q}
                        </span>
                      </span>
                      <span className="oph-accordion-icon">
                        <Plus className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-[62ch] pb-6 pl-[2.5rem] pr-10 text-[0.9375rem] leading-relaxed text-[var(--ink-soft)]">
                            {f.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
