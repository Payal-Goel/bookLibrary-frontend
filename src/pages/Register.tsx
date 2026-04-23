import { useState } from "react";
import axios from "axios";
import API from "../service/api";

export default function Register() {
  const [data, setData] = useState({ name: "", email: "", password: "" });

  const register = async () => {
    try {
      if (!data.name || !data.email || !data.password) {
        alert("Please fill in all fields.");
        return;
      }
      await API.post("/register/", data);
      alert("Registration successful! You can now login.");
      window.location.href = "/";
    } catch (error) {
      console.error("Registration error:", error);
      if (axios.isAxiosError(error)) {
        if (!error.response) {
          alert("Registration failed: Cannot reach server. Is the backend running?");
        } else {
          const msg = error.response.data?.error || error.response.data?.detail || "Registration failed.";
          alert(`Registration failed: ${msg}`);
        }
      } else {
        alert("Registration failed: Unexpected error.");
      }
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px" }}>
      <h2>Register</h2>
      <input 
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        onChange={(e) => setData({ ...data, name: e.target.value })} 
        placeholder="Full Name" 
      />
      <input 
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        onChange={(e) => setData({ ...data, email: e.target.value })} 
        placeholder="Email" 
      />
      <input 
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        type="password" 
        onChange={(e) => setData({ ...data, password: e.target.value })}
        placeholder="Password" 
      />
      <button 
        style={{ padding: "10px 20px", cursor: "pointer", background: "#28a745", color: "white", border: "none", borderRadius: "4px" }}
        onClick={register}
      >
        Register
      </button>
      <p style={{ marginTop: "15px" }}>
        Already have an account? <a href="/">Login here</a>
      </p>
    </div>
  );
}