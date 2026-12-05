/* global cy, describe, it, expect */

describe("Portfolio authentication and project management", () => {
  it("signs up, signs in, adds and edits a project, then signs out", () => {
    const runId = Date.now();
    const email = `assignment4-${runId}@example.com`;
    const password = "PortfolioTest!42";
    const title = `Cypress project ${runId}`;
    const updatedTitle = `${title} updated`;

    cy.intercept("POST", "**/api/users").as("signUp");
    cy.intercept("POST", "**/api/users/signin").as("signIn");
    cy.intercept("POST", "**/api/projects").as("addProject");
    cy.intercept("PUT", "**/api/projects/*").as("editProject");

    cy.visit("/admin/projects");
    cy.location("pathname").should("eq", "/signin");
    cy.contains("a", "Create an account").click();
    cy.get('input[name="firstname"]').type("Cypress");
    cy.get('input[name="lastname"]').type("Tester");
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password, { log: false });
    cy.contains("button", "Sign Up").click();
    cy.wait("@signUp").its("response.statusCode").should("eq", 201);
    cy.contains("Account created.").should("be.visible");

    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password, { log: false });
    cy.contains("button", "Sign In").click();
    let auth;
    let accountUrl;
    cy.wait("@signIn").then(({ request, response }) => {
      expect(response.statusCode).to.eq(200);
      auth = `Bearer ${response.body.token}`;
      accountUrl = request.url.replace(/\/signin$/, `/${response.body.data.id}`);
    });
    cy.location("pathname").should("eq", "/admin/projects");
    cy.contains("h1", "Manage Projects").should("be.visible");

    cy.get('input[name="title"]').type(title);
    cy.get('textarea[name="description"]').type("Project added by the automated test.");
    cy.contains("button", "Add Project").click();
    let projectUrl;
    cy.wait("@addProject").then(({ request, response }) => {
      expect(request.headers.authorization).to.eq(auth);
      expect(response.statusCode).to.eq(201);
      projectUrl = `${request.url}/${response.body.data.id}`;
    });
    cy.contains("li", title).contains("button", "Edit").click();
    cy.get('input[name="title"]').clear().type(updatedTitle);
    cy.contains("button", "Save Changes").click();
    cy.wait("@editProject").then(({ request, response }) => {
      expect(request.headers.authorization).to.eq(auth);
      expect(response.statusCode).to.eq(200);
    });
    cy.contains("li", updatedTitle).should("be.visible");

    cy.contains("a", /^Projects$/).click();
    cy.contains("h2", updatedTitle).should("be.visible");

    cy.contains("button", "Sign Out").click();
    cy.location("pathname").should("eq", "/signin");
    cy.contains("a", "Admin Dashboard").should("not.exist");
    cy.visit("/admin/projects");
    cy.location("pathname").should("eq", "/signin");

    cy.then(() => {
      cy.request({ method: "DELETE", url: projectUrl, headers: { Authorization: auth } });
      cy.request({ method: "DELETE", url: accountUrl, headers: { Authorization: auth } });
    });
  });
});
