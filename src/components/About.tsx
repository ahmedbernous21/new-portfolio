import { about, education } from "@/data/content";

export function About() {
  return (
    <section id="about" className="wrap section split">
      <h2 className="big">{about.headline}</h2>
      <div className="prose">
        <p className="lead">{about.intro}</p>
        {about.journey.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
        <p>
          {education.degree}, {education.institution}, {education.location}.
        </p>
      </div>
    </section>
  );
}
