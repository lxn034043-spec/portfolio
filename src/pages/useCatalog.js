import { useEffect, useState } from "react";
import { apiUrl } from "../api";

export default function useCatalog(resource) {
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(apiUrl(resource), { signal: controller.signal });
        if (!response.ok) throw new Error("Could not load the list.");
        const result = await response.json();
        if (!Array.isArray(result.data)) throw new Error("Invalid list response.");
        if (!controller.signal.aborted) setItems(result.data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    load();
    return () => controller.abort();
  }, [resource]);

  return { items, failed };
}
