import { experience } from "@/data/content";

export function Experience() {
  return (
    <section id="experience" className="wrap section">
      <h2 className="big">Where I&apos;ve shipped</h2>
      <div className="jobs">
        {experience.map((job) => (
          <details key={`${job.company}-${job.period}`} className="job">
            <summary>
              <h3>{job.company}</h3>
              <span>{job.role}</span>
              <span className="quiet">{job.period}</span>
            </summary>
            <div>
              <p className="quiet">
                {job.type.replace(" · ", ", ")}. {job.location.replace(" · ", ", ")}.
              </p>
              <ul>
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <p className="quiet">{job.tags.join(", ")}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
