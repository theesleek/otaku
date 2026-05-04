import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";

const Navbar = () => {
  const { user, logout } = useAuth();
  const title = `${user?.username || "OtakuVault"}'s Records`;

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#111827]/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <h1 className="text-xl font-bold tracking-wide text-[var(--text-primary)] md:text-2xl">{title}</h1>
        <motion.button
          type="button"
          onClick={logout}
          whileTap={{ scale: 0.97 }}
          className="premium-btn rounded px-4 py-2 text-sm font-medium"
        >
          Logout
        </motion.button>
      </div>
    </header>
  );
};

export default Navbar;
