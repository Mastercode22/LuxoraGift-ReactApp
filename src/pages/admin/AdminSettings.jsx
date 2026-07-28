import { useState, useEffect, useCallback } from "react";
import { FiSettings, FiSave, FiRefreshCw, FiGlobe, FiMail, FiPhone, FiMapPin, FiShare2 } from "react-icons/fi";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

const FIELD_GROUPS = [
  {
    title: "Store Identity",
    icon: FiGlobe,
    fields: [
      { key: "site_name", label: "Store Name", type: "text", placeholder: "LuxoraGift" },
      { key: "currency", label: "Currency", type: "select", options: ["USD", "EUR", "GBP", "CAD", "AUD"] },
      { key: "timezone", label: "Timezone", type: "select", options: ["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Paris", "Asia/Tokyo"] },
    ],
  },
  {
    title: "Contact Details",
    icon: FiMail,
    fields: [
      { key: "contact_email", label: "Contact Email", type: "email", placeholder: "concierge@luxoragift.com" },
      { key: "contact_phone", label: "Contact Phone", type: "text", placeholder: "+1 (800) 589-6721" },
      { key: "store_address", label: "Store Address", type: "text", placeholder: "123 Luxury Blvd, Beverly Hills" },
    ],
  },
  {
    title: "Shipping & Pricing",
    icon: FiMapPin,
    fields: [
      { key: "free_shipping_threshold", label: "Free Shipping Threshold ($)", type: "number", placeholder: "500" },
    ],
  },
  {
    title: "Social Media",
    icon: FiShare2,
    fields: [
      { key: "social_instagram", label: "Instagram URL", type: "text", placeholder: "https://instagram.com/luxoragift" },
      { key: "social_twitter", label: "Twitter / X URL", type: "text", placeholder: "https://twitter.com/luxoragift" },
      { key: "social_facebook", label: "Facebook URL", type: "text", placeholder: "https://facebook.com/luxoragift" },
    ],
  },
];

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.fetchSettings();
      setSettings(data);
      setDirty(false);
    } catch {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSettings(); }, [loadSettings]);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminService.saveSettings(settings);
      toast.success("Settings saved successfully!");
      setDirty(false);
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const renderField = (field) => {
    const value = settings[field.key] ?? "";

    if (field.type === "select") {
      return (
        <select
          value={value}
          onChange={e => handleChange(field.key, e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-[#11111E] border border-white/10 focus:border-[#6C4DFF] text-white font-bold outline-none transition-colors"
        >
          {field.options.map(opt => (
            <option key={opt} value={opt} className="bg-[#141424]">{opt}</option>
          ))}
        </select>
      );
    }

    return (
      <input
        type={field.type}
        placeholder={field.placeholder}
        value={value}
        onChange={e => handleChange(field.key, e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-white placeholder-white/30 outline-none transition-colors font-bold"
      />
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Global Configuration</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">System & Store Settings</h1>
          <p className="text-xs text-white/50 mt-1">Configure global store parameters, contact info, and integrations.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadSettings}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors"
          >
            <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !dirty}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all ${
              dirty
                ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white hover:scale-105 shadow-[#6C4DFF]/30"
                : "bg-white/5 text-white/40 cursor-not-allowed"
            }`}
          >
            <FiSave size={14} />
            {saving ? "Saving..." : dirty ? "Save Changes" : "All Saved"}
          </button>
        </div>
      </div>

      {/* Maintenance Mode Toggle */}
      <div className="p-5 rounded-2xl bg-rose-500/5 border border-rose-500/20 flex items-center justify-between">
        <div>
          <div className="font-extrabold text-white text-sm">Maintenance Mode</div>
          <div className="text-xs text-white/50 mt-0.5">Temporarily take your store offline for maintenance.</div>
        </div>
        <button
          onClick={() => handleChange("maintenance_mode", settings.maintenance_mode === "1" ? "0" : "1")}
          className={`relative w-12 h-6 rounded-full transition-colors ${
            settings.maintenance_mode === "1" ? "bg-rose-500" : "bg-white/10"
          }`}
        >
          <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all ${
            settings.maintenance_mode === "1" ? "left-6" : "left-0.5"
          }`} />
        </button>
      </div>

      {loading ? (
        <div className="space-y-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 animate-pulse space-y-4">
              <div className="h-4 bg-white/10 rounded w-1/4" />
              {Array.from({ length: 2 }).map((__, j) => (
                <div key={j} className="space-y-2">
                  <div className="h-2 bg-white/5 rounded w-1/5" />
                  <div className="h-10 bg-white/5 rounded-xl" />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {FIELD_GROUPS.map(group => {
            const Icon = group.icon;
            return (
              <div key={group.title} className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#6C4DFF] to-[#A855F7] flex items-center justify-center">
                    <Icon size={14} className="text-white" />
                  </div>
                  <h3 className="text-sm font-extrabold text-white">{group.title}</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {group.fields.map(field => (
                    <div key={field.key} className="space-y-1.5">
                      <label className="font-bold uppercase tracking-wider text-white/50">{field.label}</label>
                      {renderField(field)}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Save Button (bottom) */}
      <div className="flex justify-end pb-8">
        <button
          onClick={handleSave}
          disabled={saving || !dirty}
          className={`flex items-center gap-2 px-8 py-3.5 rounded-full font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all ${
            dirty
              ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white hover:scale-105 shadow-[#6C4DFF]/30"
              : "bg-white/5 text-white/30 cursor-not-allowed"
          }`}
        >
          <FiSave size={14} />
          {saving ? "Saving..." : dirty ? "Save All Settings" : "✓ All Changes Saved"}
        </button>
      </div>
    </div>
  );
}
