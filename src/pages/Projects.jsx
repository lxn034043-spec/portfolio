import useCatalog from "./useCatalog";

function Projects() {
  const { items: projects, failed } = useCatalog("projects");

  return (
    <main className="projects-page">
      <h1>My Projects</h1>
      {failed && <p role="alert">Could not load projects. Please refresh and try again.</p>}
      {!failed && projects === null && <p role="status">Loading projects...</p>}
      {projects?.length === 0 && <p>No projects yet.</p>}
      {projects?.map((project, index) => {
        const image = project.image && (
          <img
            src={project.image}
            alt={project.imageAlt || project.title}
            className="project-image"
            width="250"
            height="180"
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={index === 0 ? "high" : "auto"}
          />
        );
        const completion = project.completion?.slice(0, 10) || project.completionYear;

        return (
          <article className="project-card" key={project.id}>
            {image && project.openImage ? (
              <a href={project.image} target="_blank" rel="noopener noreferrer">{image}</a>
            ) : image}
            <h2>{project.title}</h2>
            {project.description && <p>{project.description}</p>}
            {project.role && <p><strong>My Role:</strong> {project.role}</p>}
            {project.outcome && <p><strong>Outcome:</strong> {project.outcome}</p>}
            {project.status && <p><strong>Status:</strong> {project.status}</p>}
            {completion && <p><strong>Completed:</strong> {completion}</p>}
          </article>
        );
      })}
    </main>
  );
}

export default Projects;
