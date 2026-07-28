import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiLock, FiMail, FiLoader, FiArrowRight } from "react-icons/fi";
import { motion } from "framer-motion";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      const user = await login(email, password);
      if (user?.role !== "admin") {
        setError("Unauthorized: Admin access required.");
        return;
      }
      navigate("/admin");
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B12] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#141424] border border-white/10 p-8 rounded-3xl shadow-2xl"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#A855F7] flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-[#6C4DFF]/30">
            LX
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Admin Vault</h1>
          <p className="text-xs text-white/40 mt-1">Authorized personnel only</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs text-center font-bold">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-white/70">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/40">
                <FiMail size={16} />
              </div>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#0B0B12] border border-white/10 rounded-xl focus:outline-none focus:border-[#6C4DFF] text-white text-sm transition-colors"
                placeholder="admin@luxoragift.com"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-white/70">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/40">
                <FiLock size={16} />
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#0B0B12] border border-white/10 rounded-xl focus:outline-none focus:border-[#6C4DFF] text-white text-sm transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 mt-4 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            {loading ? <FiLoader className="animate-spin" size={16} /> : "Access Vault"}
            {!loading && <FiArrowRight size={16} />}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
