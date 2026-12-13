import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { apiRequest } from "../api.js";

const PAGE_SIZE = 10;

const displayClass = (value) => (/^class\s/i.test(value) ? value : `Class ${value}`);

const formatActivityDate = (date) =>
  new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function UserManagement({ token, onLogout }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    apiRequest(`/auth/users?page=${page}&pageSize=${PAGE_SIZE}`, { token })
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) {
          onLogout();
          return;
        }
        setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, token, onLogout]);

  const totalPages = Math.max(1, result?.totalPages || 0);

  return (
    <section className="user-management library-section" aria-labelledby="users-heading">
      <div className="library-heading">
        <div>
          <div className="eyebrow">ACCOUNT DIRECTORY</div>
          <h2 id="users-heading">Registered users</h2>
        </div>
        <div className="user-total">
          <Users size={17} />
          <span><strong>{result?.totalUsers ?? "—"}</strong> total users</span>
        </div>
      </div>

      {error && <div className="user-list-error" role="alert">{error}</div>}

      <div className="user-table-wrap" aria-busy={loading}>
        <table className="user-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Class</th>
              <th scope="col">Last login / signup</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="user-table-message" colSpan="4">Loading users…</td></tr>
            ) : error ? (
              <tr><td className="user-table-message" colSpan="4">Could not load the user list.</td></tr>
            ) : result?.users.length ? (
              result.users.map((user) => (
                <tr key={user.id}>
                  <td className="user-name">{user.name}</td>
                  <td>{user.emailId}</td>
                  <td><span className="user-class-chip">{displayClass(user.className)}</span></td>
                  <td>
                    <span className="user-activity-date">
                      {formatActivityDate(user.lastActivityAt)}
                    </span>
                    <span className="user-activity-label">
                      {user.lastLoginAt ? "Last login" : "Signed up"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td className="user-table-message" colSpan="4">No users have signed up yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="user-pagination">
        <span>
          {result?.totalUsers
            ? `Page ${page} of ${totalPages}`
            : "No users"}
        </span>
        <div>
          <button
            className="button button-outline"
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={loading || page <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <button
            className="button button-outline"
            type="button"
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={loading || page >= totalPages || !result?.totalUsers}
            aria-label="Next page"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
