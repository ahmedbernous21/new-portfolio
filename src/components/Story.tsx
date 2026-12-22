import { metrics, story } from "@/data/content";

/** Scroll distance for the landscape to change; each step sits over one of its three states. */
export function Story() {
  return (
    <section id="story" className="story" aria-label="How I work">
      {story.map((s, i) => (
        <div key={s.title} className={`step step-${i + 1}`}>
          <div className="plate">
            <h2>{s.title}</h2>
            <p>{s.body}</p>
            {i === story.length - 1 ? (
              <dl className="figures">
                {metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      ))}
    </section>
  );
}
