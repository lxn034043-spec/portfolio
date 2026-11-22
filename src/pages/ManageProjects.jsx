import { useEffect, useState } from "react";

const projectsUrl =
  "https://portfolio-backend-dfei.onrender.com/api/projects";

function ManageProjects() {
  const [projects, setProjects] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isBusy = isSaving || isDeleting;
  const formTitle = editingProject ? "Edit Project" : "Add Project";
  const submitLabel = editingProject ? "Save Changes" : "Add Project";

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch(projectsUrl);

        if (!response.ok) {
          throw new Error();
        }

        const result = await response.json();
        setProjects(result.data);
      } catch {
        setLoadError("Could not load projects. Please refresh and try again.");
      }
    }

    loadProjects();
  }, []);

  function startEditing(project) {
    setActionError("");
    setEditingProject(project);
  }

  function cancelEditing() {
    setActionError("");
    setEditingProject(null);
  }

  async function saveProject(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);

    const project = {
      title: fields.get("title").trim(),
      description: fields.get("description").trim(),
      completion: fields.get("completion") || null,
      image: fields.get("image").trim(),
    };

    if (!project.title) {
      setActionError("Please enter a project title.");
      return;
    }

    setActionError("");
    setIsSaving(true);

    try {
      const url = editingProject
        ? `${projectsUrl}/${editingProject.id}`
        : projectsUrl;

      const response = await fetch(url, {
        method: editingProject ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project),
      });

      if (!response.ok) {
        throw new Error();
      }

      if (editingProject) {
        setProjects((currentProjects) =>
          currentProjects.map((item) =>
            item.id === editingProject.id ? { ...item, ...project } : item
          )
        );
        setEditingProject(null);
      } else {
        const result = await response.json();
        setProjects((currentProjects) => [...currentProjects, result.data]);
        form.reset();
      }
    } catch {
      setActionError("Could not save the project. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteProject(project) {
    const confirmed = window.confirm(`Delete "${project.title}"?`);

    if (!confirmed) {
      return;
    }

    setActionError("");
    setIsDeleting(true);

    try {
      const response = await fetch(`${projectsUrl}/${project.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error();
      }

      setProjects((currentProjects) =>
        currentProjects.filter((item) => item.id !== project.id)
      );
    } catch {
      setActionError("Could not delete the project. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <main>
      <h1>Manage Projects</h1>

      <h2>{formTitle}</h2>

      <form key={editingProject?.id ?? "new"} onSubmit={saveProject}>
        <p>
          <label>
            Title{" "}
            <input
              name="title"
              defaultValue={editingProject?.title ?? ""}
              required
            />
          </label>
        </p>

        <p>
          <label>
            Description{" "}
            <textarea
              name="description"
              defaultValue={editingProject?.description ?? ""}
            />
          </label>
        </p>

        <p>
          <label>
            Completion Date{" "}
            <input
              name="completion"
              type="date"
              defaultValue={editingProject?.completion?.slice(0, 10) ?? ""}
            />
          </label>
        </p>

        <p>
          <label>
            Image URL{" "}
            <input
              name="image"
              type="url"
              defaultValue={editingProject?.image ?? ""}
            />
          </label>
        </p>

        <button type="submit" disabled={projects === null || isBusy}>
          {isSaving ? "Saving..." : submitLabel}
        </button>

        {editingProject && (
          <button type="button" onClick={cancelEditing} disabled={isBusy}>
            Cancel
          </button>
        )}
      </form>

      {actionError && <p role="alert">{actionError}</p>}

      <h2>Project List</h2>
      {loadError && <p role="alert">{loadError}</p>}
      {!loadError && projects === null && <p>Loading projects...</p>}
      {projects?.length === 0 && <p>No projects yet.</p>}

      <ul>
        {projects?.map((project) => (
          <li key={project.id}>
            {project.title}{" "}
            <button
              type="button"
              onClick={() => startEditing(project)}
              disabled={isBusy}
            >
              Edit
            </button>{" "}
            <button
              type="button"
              onClick={() => deleteProject(project)}
              disabled={isBusy || editingProject !== null}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default ManageProjects;