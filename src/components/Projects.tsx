import Image from "next/image";
import { featuredProjects, moreProjects, site, type FeaturedProject } from "@/data/content";

function Details({ project }: { project: FeaturedProject }) {
  const cs = project.caseStudy;
  return (
    <details className="more">
      <summary>{cs ? "Read the case study" : "Role and scope"}</summary>
      <dl>
        <div>
          <dt>Role</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt>Scope</dt>
          <dd>{project.scope.join(", ")}</dd>
        </div>
        {cs ? (
          <>
            <div>
              <dt>Problem</dt>
              <dd>{cs.problem}</dd>
            </div>
            <div>
              <dt>What I built</dt>
              <dd>
                <ul>{cs.built.map((x) => <li key={x}>{x}</li>)}</ul>
              </dd>
            </div>
            {cs.decisions?.length ? (
              <div>
                <dt>Decisions</dt>
                <dd>
                  <ul>{cs.decisions.map((x) => <li key={x}>{x}</li>)}</ul>
                </dd>
              </div>
            ) : null}
            {cs.outcome ? (
              <div>
                <dt>Outcome</dt>
                <dd>{cs.outcome}</dd>
              </div>
            ) : null}
          </>
        ) : null}
        {project.stack?.length ? (
          <div>
            <dt>Built with</dt>
            <dd>{project.stack.join(", ")}</dd>
          </div>
        ) : null}
      </dl>
    </details>
  );
}

function Body({ project }: { project: FeaturedProject }) {
  return (
    <div className="work-body">
      <h3>{project.title}</h3>
      <p className="quiet">
        {project.kind}
        <br />
        {project.status}
      </p>
      <p>{project.summary}</p>
      {project.note ? <p className="quiet">{project.note}</p> : null}
      {project.links.map((l) => (
        <p key={l.href}>
          <a className="link" href={l.href} target="_blank" rel="noopener noreferrer">
            {l.href.includes("github.com") ? "View the code on GitHub" : `Visit ${l.label}`}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ))}
      <Details project={project} />
    </div>
  );
}

export function Projects() {
  const shown = featuredProjects.filter((p) => p.flow || p.shot || p.mark.type === "image");
  const quiet = featuredProjects.filter((p) => !shown.includes(p));

  return (
    <section id="work" className="wrap section">
      <h2 className="big">What I build and keep running</h2>

      {shown.map((p) => (
        <article key={p.id} id={`work-${p.id}`} className="work">
          <div className="work-shot">
            {p.flow ? (
              <ol className="flow">
                {p.flow.map((f) => (
                  <li key={f.title}>
                    <div>
                      <strong>{f.title}</strong>
                      {f.body}
                    </div>
                  </li>
                ))}
              </ol>
            ) : p.shot ? (
              <Image src={p.shot.src} alt={p.shot.alt} width={p.shot.width} height={p.shot.height} sizes="(min-width: 900px) 60vw, 100vw" />
            ) : p.mark.type === "image" ? (
              <Image className="logo" src={p.mark.src} alt={p.mark.alt} width={200} height={200} />
            ) : null}
          </div>
          <Body project={p} />
        </article>
      ))}

      <div className="work-pair">
        {quiet.map((p) => (
          <article key={p.id} id={`work-${p.id}`}>
            <Body project={p} />
          </article>
        ))}
      </div>

      <h3 className="mid">Also built</h3>
      <ul className="rows">
        {moreProjects.map((p) => (
          <li key={p.title}>
            <h4>{p.title}</h4>
            <p>
              {p.description} <span className="quiet">{p.tags.join(", ")}.</span>
            </p>
            {p.href ? (
              <a className="link" href={p.href} target="_blank" rel="noopener noreferrer">
                View code<span className="sr-only"> for {p.title} (opens in a new tab)</span>
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <p>
        <a className="link" href={site.github} target="_blank" rel="noopener noreferrer">
          More on GitHub
        </a>
      </p>
    </section>
  );
}
