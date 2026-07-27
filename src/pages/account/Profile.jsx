import { useState, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/authService";
import { Camera, Upload, Trash2, CheckCircle2, User, Mail, Phone, Calendar, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ProfileSettings() {
  const { user, refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    ...(user?.profile || {})
  });
  const [previewAvatar, setPreviewAvatar] = useState(user?.profile?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop");
  const [toast, setToast] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewAvatar(url);
      setFormData((prev) => ({
        ...prev,
        avatar: url
      }));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (user) {
      const updatedUser = {
        ...user,
        profile: {
          ...user.profile,
          ...formData
        }
      };
      authService.updateUser(updatedUser);
      refreshUser();
    }
    setToast(true);
    setTimeout(() => setToast(false), 3000);
  };

  const handleReset = () => {
    setFormData({
      ...(user?.profile || {})
    });
    setPreviewAvatar(user?.profile?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl text-ink dark:text-white">My Profile Settings</h1>
          <p className="text-ink/60 dark:text-white/60 text-sm mt-1">Update your personal account credentials and VIP preferences.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="neumorphic-card rounded-[36px] p-6 sm:p-10 border border-line dark:border-white/10 space-y-10">
        {/* Avatar Section */}
        <div>
          <h2 className="text-lg font-bold text-ink dark:text-white mb-6 flex items-center gap-2">
            <Camera size={20} className="text-[#6C4DFF]" /> Profile Picture
          </h2>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="relative group w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-[#6C4DFF]/50 shrink-0 bg-black/5 dark:bg-black/40 shadow-2xl">
              <img src={previewAvatar} alt="Profile" className="w-full h-full object-cover" />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
              >
                <Camera size={26} className="text-[#FFD166] mb-1" />
                <span className="text-[11px] font-bold">Change Photo</span>
              </div>
            </div>

            <div className="flex flex-col justify-center space-y-3">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#6C4DFF]/20 hover:bg-[#6C4DFF] text-[#6C4DFF] hover:text-white rounded-xl text-xs font-bold transition-all border border-[#6C4DFF]/30"
                >
                  <Upload size={16} /> Upload New Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const fallback = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop";
                    setPreviewAvatar(fallback);
                    setFormData((prev) => ({ ...prev, avatar: fallback }));
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-xs font-bold transition-all border border-red-500/20"
                >
                  <Trash2 size={16} /> Remove Photo
                </button>
              </div>
              <p className="text-ink/50 dark:text-white/40 text-xs">Recommended: PNG, JPG, or WEBP under 5MB. Square aspect ratio.</p>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/png, image/jpeg, image/webp"
              className="hidden"
            />
          </div>
        </div>

        {/* Personal Info Grid */}
        <div>
          <h2 className="text-lg font-bold text-ink dark:text-white mb-6 flex items-center gap-2">
            <User size={20} className="text-[#A855F7]" /> Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-ink/70 dark:text-white/70 text-xs font-bold uppercase tracking-wider">Full Name</label>
              <input
                name="fullName"
                value={formData.fullName || ""}
                onChange={handleChange}
                className="w-full bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 rounded-2xl px-4 py-3 text-ink dark:text-white focus:outline-none focus:border-[#6C4DFF] transition-all text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-ink/70 dark:text-white/70 text-xs font-bold uppercase tracking-wider">Username</label>
              <input
                name="username"
                value={formData.username || ""}
                onChange={handleChange}
                className="w-full bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 rounded-2xl px-4 py-3 text-ink dark:text-white focus:outline-none focus:border-[#6C4DFF] transition-all text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-ink/70 dark:text-white/70 text-xs font-bold uppercase tracking-wider">Email Address</label>
              <input
                name="email"
                type="email"
                value={formData.email || ""}
                onChange={handleChange}
                className="w-full bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 rounded-2xl px-4 py-3 text-ink dark:text-white focus:outline-none focus:border-[#6C4DFF] transition-all text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-ink/70 dark:text-white/70 text-xs font-bold uppercase tracking-wider">Phone Number</label>
              <input
                name="phone"
                value={formData.phone || ""}
                onChange={handleChange}
                className="w-full bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 rounded-2xl px-4 py-3 text-ink dark:text-white focus:outline-none focus:border-[#6C4DFF] transition-all text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-ink/70 dark:text-white/70 text-xs font-bold uppercase tracking-wider">Date Of Birth</label>
              <input
                name="dob"
                type="date"
                value={formData.dob || ""}
                onChange={handleChange}
                className="w-full bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 rounded-2xl px-4 py-3 text-ink dark:text-white focus:outline-none focus:border-[#6C4DFF] transition-all text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-ink/70 dark:text-white/70 text-xs font-bold uppercase tracking-wider">Gender</label>
              <select
                name="gender"
                value={formData.gender || "Male"}
                onChange={handleChange}
                className="w-full bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 rounded-2xl px-4 py-3 text-ink dark:text-white focus:outline-none focus:border-[#6C4DFF] transition-all text-sm"
              >
                <option value="Male" className="bg-surface dark:bg-[#0F0F11]">Male</option>
                <option value="Female" className="bg-surface dark:bg-[#0F0F11]">Female</option>
                <option value="Other" className="bg-surface dark:bg-[#0F0F11]">Other</option>
                <option value="Prefer not to say" className="bg-surface dark:bg-[#0F0F11]">Prefer Not To Say</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-ink/70 dark:text-white/70 text-xs font-bold uppercase tracking-wider">Biography / VIP Notes</label>
              <textarea
                name="bio"
                value={formData.bio || ""}
                onChange={handleChange}
                rows={3}
                className="w-full bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 rounded-2xl px-4 py-3 text-ink dark:text-white focus:outline-none focus:border-[#6C4DFF] transition-all text-sm resize-none"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-line dark:border-white/10">
          <button
            type="submit"
            className="px-8 py-3.5 bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] hover:opacity-95 text-white font-bold text-sm tracking-wide uppercase rounded-2xl transition-all shadow-[0_8px_25px_rgba(108,77,255,0.4)]"
          >
            Save Profile Changes
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-8 py-3.5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-ink dark:text-white font-bold text-sm tracking-wide uppercase rounded-2xl transition-all"
          >
            Cancel / Reset
          </button>
        </div>
      </form>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-8 right-8 z-[9999] bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm border border-white/20"
          >
            <CheckCircle2 size={22} className="text-white" /> Profile Credentials Successfully Updated
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}