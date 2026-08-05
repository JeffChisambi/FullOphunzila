import { CheckCircle2 } from "lucide-react";

const bullets = [
  "Left school early? You can start again",
  "Failed MSCE? Prepare better and pass next time",
  "Struggling to understand lessons? Get help in your own language",
  "Busy with work or family? Learn on your own schedule",
];

const tags = ["Adult learners", "School dropouts", "MSCE repeaters", "Anyone ready for a second chance"];

const WhoItsFor = () => (
  <section className="relative py-20 overflow-hidden" id="who-its-for" style={{ background: "#d4f0e2" }}>
    {/* Blob — bottom-right */}
    <svg aria-hidden="true" className="absolute -bottom-16 -right-16 w-[220px] h-[200px] opacity-40 pointer-events-none" viewBox="0 0 220 200" fill="none">
      <ellipse cx="110" cy="100" rx="110" ry="100" fill="#a8dfc0" />
    </svg>
    {/* Small blob — top-left */}
    <svg aria-hidden="true" className="absolute top-4 -left-10 w-[120px] h-[110px] opacity-35 pointer-events-none" viewBox="0 0 120 110" fill="none">
      <ellipse cx="60" cy="55" rx="60" ry="55" fill="#b6e4c8" />
    </svg>
    {/* Tiny dot */}
    <svg aria-hidden="true" className="absolute top-16 right-[30%] w-[10px] h-[10px] opacity-55 pointer-events-none" viewBox="0 0 10 10" fill="none">
      <circle cx="5" cy="5" r="5" fill="#7ecba0" />
    </svg>

    <div className="container max-w-3xl text-center space-y-8">
      <h2 className="text-3xl md:text-4xl font-bold">Built for Real People, Real Challenges</h2>
      <ul className="space-y-4 text-left mx-auto max-w-lg">
        {bullets.map((b) => (
          <li key={b} className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <span className="text-muted-foreground">{b}</span>
          </li>
        ))}
      </ul>
      <p className="font-semibold text-foreground">This platform is designed for:</p>
      <div className="flex flex-wrap justify-center gap-3">
        {tags.map((t) => (
          <span key={t} className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">{t}</span>
        ))}
      </div>
    </div>
  </section>
);

export default WhoItsFor;
