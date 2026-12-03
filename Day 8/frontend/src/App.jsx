import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/users";

function App() {
  const [authMode, setAuthMode] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);

  // Registration fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [role, setRole] = useState("student");

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // UI feedback
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [rbacMessage, setRbacMessage] = useState("");

  // Identify the logged-in user via HttpOnly cookie
  const fetchCurrentUser = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/me`, {
        credentials: "include",
      });

      if (!response.ok) {
        setCurrentUser(null);
        setUsers([]);
        return;
      }

      const data = await response.json();
      setCurrentUser(data.user);

      if (data.user?.role === "admin") {
        await fetchAllUsers();
      }
    } catch {
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await fetch(API_URL, {
        credentials: "include",
      });

      if (!response.ok) {
        setUsers([]);
        return;
      }

      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      setUsers([]);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  // Register new user
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!name || !email || !password || !age) {
      setError("Please fill all registration fields");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          password,
          age: Number(age),
          role,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to register user");
      }

      setMessage("User registered successfully! You can now log in.");
      setName("");
      setEmail("");
      setPassword("");
      setAge("");
      setRole("student");
      setAuthMode("login");
    } catch (err) {
      setError(err.message);
    }
  };

  // Login using email and password
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setRbacMessage("");

    if (!loginEmail || !loginPassword) {
      setError("Please enter email and password");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setCurrentUser(data.user);
      setLoginEmail("");
      setLoginPassword("");
      setMessage("Login successful! JWT stored in HttpOnly cookie.");

      if (data.user?.role === "admin") {
        await fetchAllUsers();
      } else {
        setUsers([]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Logout by clearing cookie
  const handleLogout = async () => {
    try {
      setError("");
      setMessage("");
      setRbacMessage("");

      const response = await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setCurrentUser(null);
      setUsers([]);
      setMessage("Logged out and cookie cleared.");
    } catch (err) {
      setError(err.message);
    }
  };

  // Test protected RBAC endpoints
  const testProtectedRoute = async (endpoint) => {
    try {
      setError("");
      setRbacMessage("");

      const response = await fetch(`${API_URL}/${endpoint}`, {
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Access denied");
      }

      setRbacMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  // Admin-only: Delete user
  const deleteUser = async (id) => {
    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to delete user");
      }

      setMessage("User deleted successfully!");
      await fetchAllUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>User Auth & RBAC System</h1>
        <p>JWT HttpOnly Cookie Authentication with Role-Based Access Control</p>
      </div>

      {loading ? (
        <div className="form-container">
          <p>Checking session...</p>
        </div>
      ) : !currentUser ? (
        <div className="auth-wrapper">
          <div className="form-container">
            <div className="tab-group">
              <button
                type="button"
                className={authMode === "login" ? "tab-btn active" : "tab-btn"}
                onClick={() => {
                  setAuthMode("login");
                  setError("");
                  setMessage("");
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={authMode === "register" ? "tab-btn active" : "tab-btn"}
                onClick={() => {
                  setAuthMode("register");
                  setError("");
                  setMessage("");
                }}
              >
                Register
              </button>
            </div>

            {authMode === "login" ? (
              <form onSubmit={handleLogin}>
                <h2>Login</h2>

                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />

                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />

                <button type="submit">Login</button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <h2>Register New User</h2>

                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />

                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <label>Password</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <label>Age</label>
                <input
                  type="number"
                  placeholder="Enter your age"
                  min="1"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />

                <label>Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>

                <button type="submit">Register</button>
              </form>
            )}

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}
          </div>
        </div>
      ) : (
        <div className="content">
          {/* Logged-in User Profile & RBAC Actions */}
          <div className="form-container">
            <h2>Logged-In User</h2>
            <div className="profile-info">
              <p><strong>ID:</strong> {currentUser._id}</p>
              <p><strong>Name:</strong> {currentUser.name}</p>
              <p><strong>Email:</strong> {currentUser.email}</p>
              <p><strong>Age:</strong> {currentUser.age}</p>
              <p>
                <strong>Role:</strong>{" "}
                <span className={`role-badge ${currentUser.role}`}>
                  {currentUser.role}
                </span>
              </p>
            </div>

            <div className="rbac-actions">
              <button
                type="button"
                onClick={() => testProtectedRoute("dashboard")}
              >
                Access User Dashboard
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => testProtectedRoute("admin")}
              >
                Access Admin Route
              </button>
              <button
                type="button"
                className="delete-btn logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>

            {rbacMessage && <p className="success">{rbacMessage}</p>}
            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}
          </div>

          {/* Role-Based Users Table */}
          <div className="users-container">
            <h2>All Users (Admin Only)</h2>

            {currentUser.role !== "admin" ? (
              <p>
                You are logged in as <strong>{currentUser.role}</strong>. Only
                users with the <strong>admin</strong> role can view and manage
                all users.
              </p>
            ) : users.length === 0 ? (
              <p>No users found.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Age</th>
                      <th>Role</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id}>
                        <td>{user._id}</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.age}</td>
                        <td>{user.role}</td>
                        <td>
                          {user._id !== currentUser._id ? (
                            <button
                              className="delete-btn"
                              onClick={() => deleteUser(user._id)}
                            >
                              Delete
                            </button>
                          ) : (
                            <span>Current User</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
