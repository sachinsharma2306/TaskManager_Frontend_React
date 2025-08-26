import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Login({ setIsAuthenticated }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
        setIsAuthenticated(true);
        navigate("/tasks");
      } else {
        const data = await response.json();
        setError(data.detail || "Invalid credentials");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Login to continue</p>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <button type="submit" style={styles.button}>
            Login
          </button>
        </form>

        <p style={styles.footer}>
          Don’t have an account?{" "}
          <Link to="/register" style={styles.link}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f5f7fa", // light background
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "360px",
    padding: "30px",
    borderRadius: "12px",
    background: "#fff",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.08)", // softer shadow
    textAlign: "center",
  },
  title: {
    marginBottom: "8px",
    fontSize: "24px",
    fontWeight: "600",
    color: "#2d3748", // neutral dark gray
  },
  subtitle: {
    marginBottom: "20px",
    fontSize: "14px",
    color: "#585a5eff", // softer gray
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  input: {
    padding: "12px",
    fontSize: "14px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    outline: "none",
    transition: "0.2s",
  },
  button: {
    padding: "12px",
    fontSize: "15px",
    fontWeight: "600",
    borderRadius: "8px",
    border: "none",
    background: "#51aee7ff", // light blue
    color: "#fff",
    cursor: "pointer",
    transition: "0.3s",
  },
  error: {
    color: "#e53e3e", // soft red
    fontSize: "13px",
    marginBottom: "10px",
  },
  footer: {
    marginTop: "20px",
    fontSize: "13px",
    color: "#4a5568",
  },
  link: {
    color: "#3182ce", // soft professional blue
    textDecoration: "none",
    fontWeight: "500",
  },
};

export default Login;
