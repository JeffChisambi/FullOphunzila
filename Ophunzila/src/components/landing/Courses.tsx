import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Clock3, ListChecks } from "lucide-react";
import { Reveal, SectionHeading } from "./ui";
import pathSciences from "@/assets/landing/path-sciences.jpg";
import pathMaths from "@/assets/landing/path-maths.jpg";
import pathLanguages from "@/assets/landing/path-languages.jpg";
import pathHumanities from "@/assets/landing/path-humanities.jpg";
import pathCommerce from "@/assets/landing/path-commerce.jpg";

type Course = {
  title: string;
  subject: string;
  image: string;
  lessons: number;
  quizzes: number;
  level: string;
  topics: string;
  accent: "forest" | "tangerine" | "moss";
};

const courses: Course[] = [
  {
    title: "Biology: Cells to Ecosystems",
    subject: "Biology",
    image: pathSciences,
    lessons: 60,
    quizzes: 12,
    level: "Form 3 – 4",
    topics: "Cell division · Genetics · Ecology · Photosynthesis",
    accent: "forest",
  },
  {
    title: "Mathematics: Algebra & Graphs",
    subject: "Mathematics",
    image: pathMaths,
    lessons: 72,
    quizzes: 16,
    level: "Form 1 – 4",
    topics: "Quadratics · Functions · Simultaneous equations",
    accent: "tangerine",
  },
  {
    title: "English: Comprehension & Composition",
    subject: "English",
    image: pathLanguages,
    lessons: 48,
    quizzes: 10,
    level: "Form 1 – 4",
    topics: "Summary writing · Essays · Grammar · Poetry",
    accent: "moss",
  },
  {
    title: "Geography: Malawi & the World",
    subject: "Geography",
    image: pathHumanities,
    lessons: 40,
    quizzes: 9,
    level: "Form 1 – 4",
    topics: "Map work · Climate · Population · Industry",
    accent: "forest",
  },
  {
    title: "Physical Science: Forces & Energy",
    subject: "Physical Science",
    image: pathSciences,
    lessons: 54,
    quizzes: 14,
    level: "Form 3 – 4",
    topics: "Motion · Electricity · Waves · Heat",
    accent: "moss",
  },
  {
    title: "Business Studies: Practice & Theory",
    subject: "Business Studies",
    image: pathCommerce,
    lessons: 36,
    quizzes: 8,
    level: "Form 1 – 4",
    topics: "Bookkeeping · Business law · Marketing",
    accent: "tangerine",
  },
];

const accentStyles: Record<Course["accent"], string> = {
  forest: "bg-[var(--forest)] text-[var(--paper)]",
  tangerine: "bg-[var(--tangerine)] text-[#fff8f2]",
  moss: "bg-[var(--moss)] text-[var(--paper)]",
};

const Courses = () => (
  <section id="courses" className="relative scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24">
    <div className="mx-auto w-full max-w-[1240px]">
      <SectionHeading
        index="03"
        eyebrow="Starting now"
        title={
          <>
            Grab a seat.
          </>
        }
        lede="A snapshot of what learners are working through this term. Every course includes the AI tutor, quiz bank and past-paper bank."
        action={
          <Link to="/signup" className="oph-link self-start">
            Browse all courses
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.05}>
            <Link
              to="/signup"
              className="oph-lift group flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-[var(--line)] bg-[var(--paper)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={c.image}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
                  loading="lazy"
                />
                <span
                  className={`oph-mono absolute left-3 top-3 rounded-full px-2.5 py-1 ${accentStyles[c.accent]}`}
                >
                  {c.subject}
                </span>
                <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[rgba(243,239,230,0.94)] text-[var(--ink)] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-[1.0625rem] font-semibold leading-snug text-[var(--ink)]">
                  {c.title}
                </h3>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-[var(--muted)]">
                  {c.topics}
                </p>

                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--line)] pt-4 mt-4">
                  <span className="oph-mono flex items-center gap-1.5 text-[var(--muted)]">
                    <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {c.lessons} lessons
                  </span>
                  <span className="oph-mono flex items-center gap-1.5 text-[var(--muted)]">
                    <ListChecks className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {c.quizzes} quizzes
                  </span>
                  <span className="oph-mono ml-auto flex items-center gap-1.5 text-[var(--muted)]">
                    <Clock3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {c.level}
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>

      {/* Not sure CTA */}
      <Reveal delay={0.1}>
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[var(--line)] bg-[var(--paper-soft)] px-6 py-7 sm:flex-row sm:items-center">
          <div>
            <h3 className="oph-display text-[1.6rem] text-[var(--ink)]">
              Not sure where to start?
            </h3>
            <p className="mt-1 max-w-[52ch] text-sm text-[var(--muted)]">
              Tell us which form you're in and what you want to pass. The AI
              tutor will suggest a first course in under a minute.
            </p>
          </div>
          <Link to="/signup" className="oph-btn oph-btn--dark shrink-0">
            Take the path quiz
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </Reveal>
    </div>
  </section>
);

export default Courses;
