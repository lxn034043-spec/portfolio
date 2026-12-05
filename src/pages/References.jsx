import useCatalog from "./useCatalog";

function References() {
  const { items: references, failed } = useCatalog("references");

  return (
    <main className="references-page">
      <h1>References</h1>
      {failed && <p role="alert">Could not load references. Please refresh and try again.</p>}
      {!failed && references === null && <p role="status">Loading references...</p>}
      {references?.length === 0 && <p>No references yet.</p>}
      {references?.map((reference) => (
        <article className="reference-card" key={reference.id}>
          <h2>{reference.name}</h2>
          {(reference.position || reference.company) && (
            <p>{[reference.position, reference.company].filter(Boolean).join(" · ")}</p>
          )}
          {reference.testimonial?.split(/\n\s*\n/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </article>
      ))}
    </main>
  );
}

export default References;
