
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/users";

function App() {
  const [users, setUsers] = useState([]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [role, setRole] = useState("student");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await response.json();

      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load users when component starts
  useEffect(() => {
    fetchUsers();
  }, []);

  // Create new user
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!fullName || !email || !age) {
      setError("Please fill all the fields");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fullName,
          email: email,
          age: Number(age),
          role: role,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to create user");
      }

      setMessage("User created successfully!");

      setFullName("");
      setEmail("");
      setAge("");
      setRole("student");

      await fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete user
  const deleteUser = async (id) => {
    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete user");
      }

      setMessage("User deleted successfully!");

      await fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const [name, setname ] =useState("");
  const [Age, setage] = useState("");
  
  return (
    <div className="app-container">
      <div className="header">
        <h1>User Management System</h1>
        <p>Add, view and manage users</p>
      </div>

      <div className="content">

        {/* Add User Form */}
        <div className="form-container">
          <h2>Add New User</h2>

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="student">Student</option>
            </select>

            <button type="submit">Create User</button>
          </form>

          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}
        </div>

        {/* Display Users */}
        <div className="users-container">
          <h2>All Users</h2>

          {loading ? (
            <p>Loading users...</p>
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
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.name || user.fullName}</td>
                      <td>{user.email}</td>
                      <td>{user.age}</td>
                      <td>{user.role}</td>
                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => deleteUser(user.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
