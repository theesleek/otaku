import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await registerUser(form);
      login(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to register");
    }
  };

  return (
    <main className="auth-shell flex min-h-screen items-center justify-center px-4 text-[var(--text-primary)]">
      <div className="animated-backdrop" />
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        onSubmit={handleSubmit}
        className="glass-panel w-full max-w-md space-y-4 p-6"
      >
        <h1 className="text-3xl font-bold tracking-tight">Create your OtakuVault</h1>
        <input
          required
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
          className="glass-input w-full px-3 py-2"
        />
        <input
          type="email"
          required
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          className="glass-input w-full px-3 py-2"
        />
        <input
          type="password"
          required
          minLength={6}
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          className="glass-input w-full px-3 py-2"
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <motion.button
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="premium-btn w-full rounded py-2 font-semibold"
        >
          Register
        </motion.button>
        <p className="text-sm text-[var(--text-secondary)]">
          Have an account?{" "}
          <Link to="/login" className="text-indigo-300 hover:text-indigo-200">
            Login
          </Link>
        </p>
      </motion.form>
    </main>
  );
};

export default RegisterPage;
