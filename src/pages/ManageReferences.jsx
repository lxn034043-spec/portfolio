import { useEffect, useState } from "react";

import { apiUrl, authorizedFetch } from "../api";

const referencesUrl = apiUrl("references");

function ManageReferences() {
  const [references, setReferences] = useState(null);
  const [editingReference, setEditingReference] = useState(null);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    async function loadReferences() {
      try {
        const response = await fetch(referencesUrl);
        if (!response.ok) throw new Error();

        const result = await response.json();
        setReferences(result.data);
      } catch {
        setError("Could not load references. Please refresh and try again.");
      }
    }

    loadReferences();
  }, []);

  function selectReference(reference) {
    setError("");
    setEditingReference(reference);
  }

  async function saveReference(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);
    const reference = {
      name: fields.get("name").trim(),
      position: fields.get("position").trim(),
      company: fields.get("company").trim(),
      testimonial: fields.get("testimonial").trim(),
    };

    if (!reference.name) {
      setError("Please enter a name.");
      return;
    }

    setError("");
    setIsBusy(true);

    try {
      const url = editingReference
        ? `${referencesUrl}/${editingReference.id}`
        : referencesUrl;

      const response = await authorizedFetch(url, {
        method: editingReference ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reference),
      });

      if (!response.ok) throw new Error();

      if (editingReference) {
        setReferences((current) =>
          current.map((item) =>
            item.id === editingReference.id ? { ...item, ...reference } : item
          )
        );
        setEditingReference(null);
      } else {
        const result = await response.json();
        setReferences((current) => [...current, result.data]);
        form.reset();
      }
    } catch {
      setError("Could not save the reference. Please try again.");
    } finally {
      setIsBusy(false);
    }
  }

  async function deleteReference(reference) {
    if (!window.confirm(`Delete "${reference.name}"?`)) return;

    setError("");
    setIsBusy(true);

    try {
      const response = await authorizedFetch(`${referencesUrl}/${reference.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error();

      setReferences((current) =>
        current.filter((item) => item.id !== reference.id)
      );
    } catch {
      setError("Could not delete the reference. Please try again.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main>
      <h1>Manage References</h1>
      <h2>{editingReference ? "Edit Reference" : "Add Reference"}</h2>

      <form key={editingReference?.id ?? "new"} onSubmit={saveReference}>
        <p>
          <label>
            Name{" "}
            <input
              name="name"
              defaultValue={editingReference?.name ?? ""}
              required
            />
          </label>
        </p>
        <p>
          <label>
            Position{" "}
            <input
              name="position"
              defaultValue={editingReference?.position ?? ""}
            />
          </label>
        </p>
        <p>
          <label>
            Company{" "}
            <input
              name="company"
              defaultValue={editingReference?.company ?? ""}
            />
          </label>
        </p>
        <p>
          <label>
            Testimonial{" "}
            <textarea
              name="testimonial"
              defaultValue={editingReference?.testimonial ?? ""}
            />
          </label>
        </p>

        <button type="submit" disabled={references === null || isBusy}>
          {editingReference ? "Save Changes" : "Add Reference"}
        </button>{" "}
        {editingReference && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => selectReference(null)}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p role="alert">{error}</p>}

      <h2>Reference List</h2>
      {references === null && !error && <p>Loading references...</p>}
      {references?.length === 0 && <p>No references yet.</p>}

      <ul>
        {references?.map((reference) => (
          <li key={reference.id}>
            <strong>{reference.name}</strong>{" "}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => selectReference(reference)}
            >
              Edit
            </button>{" "}
            <button
              type="button"
              disabled={isBusy || editingReference !== null}
              onClick={() => deleteReference(reference)}
            >
              Delete
            </button>
            {(reference.position || reference.company) && (
              <p>{[reference.position, reference.company].filter(Boolean).join(" · ")}</p>
            )}
            {reference.testimonial && <p>{reference.testimonial}</p>}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default ManageReferences;