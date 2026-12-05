import { useEffect, useState } from "react";

import { apiUrl, authorizedFetch } from "../api";

import { useAuth } from "../authContext";

const usersUrl = apiUrl("users");

function ManageUsers() {
  const { session } = useAuth();
  const [users, setUsers] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await fetch(usersUrl);
        if (!response.ok) throw new Error();

        const result = await response.json();
        setUsers(result.data);
      } catch {
        setError("Could not load users. Please refresh and try again.");
      }
    }

    loadUsers();
  }, []);

  function selectUser(user) {
    setError("");
    setEditingUser(user);
  }

  async function saveUser(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);
    const user = {
      firstname: fields.get("firstname").trim(),
      lastname: fields.get("lastname").trim(),
      email: fields.get("email").trim(),
    };
    if (!editingUser) user.password = fields.get("password");

    if (!user.firstname || !user.lastname || !user.email) {
      setError("Please fill in all three fields.");
      return;
    }

    setError("");
    setIsBusy(true);

    try {
      const url = editingUser ? `${usersUrl}/${editingUser.id}` : usersUrl;
      const response = await authorizedFetch(url, {
        method: editingUser ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      if (!response.ok) throw new Error((await response.json()).message);

      if (editingUser) {
        setUsers((current) =>
          current.map((item) =>
            item.id === editingUser.id ? { ...item, ...user } : item
          )
        );
        setEditingUser(null);
      } else {
        const result = await response.json();
        setUsers((current) => [...current, result.data]);
        form.reset();
      }
    } catch (error) {
      setError(error.message || "Could not save the user. Please try again.");
    } finally {
      setIsBusy(false);
    }
  }

  async function deleteUser(user) {
    if (!window.confirm(`Delete "${user.email}"?`)) return;

    setError("");
    setIsBusy(true);

    try {
      const response = await authorizedFetch(`${usersUrl}/${user.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error();

      window.dispatchEvent(new Event("portfolio:session-expired"));
    } catch {
      setError("Could not delete the user. Please try again.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main>
      <h1>Manage Users</h1>
      <h2>{editingUser ? "Edit User" : "Add User"}</h2>

      <form key={editingUser?.id ?? "new"} onSubmit={saveUser}>
        <p>
          <label>
            First Name{" "}
            <input
              name="firstname"
              defaultValue={editingUser?.firstname ?? ""}
              required
            />
          </label>
        </p>

        <p>
          <label>
            Last Name{" "}
            <input
              name="lastname"
              defaultValue={editingUser?.lastname ?? ""}
              required
            />
          </label>
        </p>

        <p>
          <label>
            Email{" "}
            <input
              name="email"
              type="email"
              defaultValue={editingUser?.email ?? ""}
              required
            />
          </label>
        </p>

        {!editingUser && (
          <p>
            <label>
              Password{" "}
              <input name="password" type="password" autoComplete="new-password" minLength={8} required />
            </label>
          </p>
        )}

        <button type="submit" disabled={users === null || isBusy}>
          {editingUser ? "Save Changes" : "Add User"}
        </button>{" "}

        {editingUser && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => selectUser(null)}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p role="alert">{error}</p>}

      <h2>User List</h2>
      {users === null && !error && <p>Loading users...</p>}
      {users?.length === 0 && <p>No users yet.</p>}

      <ul>
        {users?.map((user) => (
          <li key={user.id}>
            <strong>{user.firstname} {user.lastname}</strong>{" "}
            ({user.email}){" "}
            {session.userId === user.id && (
              <>
                <button type="button" disabled={isBusy} onClick={() => selectUser(user)}>
                  Edit
                </button>{" "}
                <button
                  type="button"
                  disabled={isBusy || editingUser !== null}
                  onClick={() => deleteUser(user)}
                >
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default ManageUsers;