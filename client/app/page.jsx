const milestones = [
  ["01", "Secure access", "Authentication and protected portal routes."],
  ["02", "Care directory", "Doctors, patients, search, filters, and pagination."],
  ["03", "Practice insights", "Actionable analytics and visual reporting."],
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <p className="eyebrow">Doctor Tracker</p>
        <h1>Healthcare administration, made clear.</h1>
        <p className="lede">A secure workspace for managing doctors, patients, and the metrics that matter.</p>
      </section>
      <section className="milestones" aria-label="Implementation roadmap">
        {milestones.map(([number, title, description]) => (
          <article key={number}>
            <span>{number}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
