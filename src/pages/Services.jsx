import useCatalog from "./useCatalog";

function Services() {
  const { items: services, failed } = useCatalog("services");

  return (
    <main className="services-page">
      <h1>My Services</h1>
      {failed && <p role="alert">Could not load services. Please refresh and try again.</p>}
      {!failed && services === null && <p role="status">Loading services...</p>}
      {services?.length === 0 && <p>No services yet.</p>}
      {services?.map((service) => (
        <article className="service-card" key={service.id}>
          <h2>{service.title}</h2>
          {service.description && <p>{service.description}</p>}
        </article>
      ))}
    </main>
  );
}

export default Services;
