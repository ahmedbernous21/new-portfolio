import { skillGroups } from "@/data/content";

export function Skills() {
  return (
    <section id="skills" className="wrap section">
      <h2 className="big">Tools I reach for</h2>
      <div className="skills">
        {skillGroups.map((g) => (
          <div key={g.id}>
            <h3>{g.label}</h3>
            <ul>
              {g.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
