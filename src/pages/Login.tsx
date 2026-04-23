import { useState } from "react";
import axios from "axios";
import API from "../service/api";

export default function Login() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const login = async () => {
    try {
      const res = await API.post("/login/", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userEmail", email);
      localStorage.setItem("isAdmin", res.data.is_staff ? "true" : "false");
      alert("Login successful!");
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Login error:", error);
      if (axios.isAxiosError(error)) {
        if (!error.response) {
          alert("Login failed: Cannot reach server. Is the backend running?");
        } else {
          const msg = error.response.data?.error || error.response.data?.detail || "Invalid credentials.";
          alert(`Login failed: ${msg}`);
        }
      } else {
        alert("Login failed: Unexpected error.");
      }
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px" }}>
      <h2>Login</h2>
      <input 
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        onChange={(e) => setEmail(e.target.value)} 
        placeholder="Email" 
      />
      <input 
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        type="password" 
        onChange={(e) => setPassword(e.target.value)} 
        placeholder="Password" 
      />
      <button 
        style={{ padding: "10px 20px", cursor: "pointer", background: "#007bff", color: "white", border: "none", borderRadius: "4px" }}
        onClick={login}
      >
        Login
      </button>
      <p style={{ marginTop: "15px" }}>
        Don't have an account? <a href="/register">Register here</a>
      </p>
    </div>
  );
}