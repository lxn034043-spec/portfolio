import { useEffect, useState } from "react";

import { apiUrl, authorizedFetch } from "../api";

const servicesUrl = apiUrl("services");

function ManageServices() {
  const [services, setServices] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    async function loadServices() {
      try {
        const response = await fetch(servicesUrl);
        if (!response.ok) throw new Error();

        const result = await response.json();
        setServices(result.data);
      } catch {
        setError("Could not load services. Please refresh and try again.");
      }
    }

    loadServices();
  }, []);

  async function saveService(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);
    const service = {
      title: fields.get("title").trim(),
      description: fields.get("description").trim(),
    };

    if (!service.title) {
      setError("Please enter a service title.");
      return;
    }

    setError("");
    setIsBusy(true);

    try {
      const url = editingService
        ? `${servicesUrl}/${editingService.id}`
        : servicesUrl;

      const response = await authorizedFetch(url, {
        method: editingService ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      });

      if (!response.ok) throw new Error();

      if (editingService) {
        setServices((current) =>
          current.map((item) =>
            item.id === editingService.id ? { ...item, ...service } : item
          )
        );
        setEditingService(null);
      } else {
        const result = await response.json();
        setServices((current) => [...current, result.data]);
        form.reset();
      }
    } catch {
      setError("Could not save the service. Please try again.");
    } finally {
      setIsBusy(false);
    }
  }

  async function deleteService(service) {
    if (!window.confirm(`Delete "${service.title}"?`)) return;

    setError("");
    setIsBusy(true);

    try {
      const response = await authorizedFetch(`${servicesUrl}/${service.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error();

      setServices((current) =>
        current.filter((item) => item.id !== service.id)
      );
    } catch {
      setError("Could not delete the service. Please try again.");
    } finally {
      setIsBusy(false);
    }
  }

  function selectService(service) {
    setError("");
    setEditingService(service);
  }

  return (
    <main>
      <h1>Manage Services</h1>
      <h2>{editingService ? "Edit Service" : "Add Service"}</h2>

      <form key={editingService?.id ?? "new"} onSubmit={saveService}>
        <p>
          <label>
            Title{" "}
            <input
              name="title"
              defaultValue={editingService?.title ?? ""}
              required
            />
          </label>
        </p>
        <p>
          <label>
            Description{" "}
            <textarea
              name="description"
              defaultValue={editingService?.description ?? ""}
            />
          </label>
        </p>
        <button type="submit" disabled={services === null || isBusy}>
          {editingService ? "Save Changes" : "Add Service"}
        </button>{" "}
        {editingService && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => selectService(null)}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p role="alert">{error}</p>}

      <h2>Service List</h2>
      {services === null && !error && <p>Loading services...</p>}
      {services?.length === 0 && <p>No services yet.</p>}

      <ul>
        {services?.map((service) => (
          <li key={service.id}>
            <strong>{service.title}</strong>{" "}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => selectService(service)}
            >
              Edit
            </button>{" "}
            <button
              type="button"
              disabled={isBusy || editingService !== null}
              onClick={() => deleteService(service)}
            >
              Delete
            </button>
            {service.description && <p>{service.description}</p>}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default ManageServices;