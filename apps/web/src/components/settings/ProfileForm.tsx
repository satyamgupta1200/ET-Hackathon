import { useState } from "react";
import { useAuthStore } from "../../store/authStore.js";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Check, User } from "lucide-react";

export function ProfileForm() {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  const [name, setName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setSuccess(false);

    try {
      const res = await api.patch("/users/me", { name });
      if (res.data?.success) {
        updateUser({ name });
        toast.success("Profile updated successfully!");
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
      }
    } catch (err: any) {
      toast.error("Failed to update profile details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
        <img
          src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.email}`}
          alt="Avatar"
          className="w-16 h-16 rounded-full border border-slate-800 bg-slate-900"
        />
        <div className="text-center sm:text-left">
          <h4 className="text-sm font-bold text-white">{user?.name}</h4>
          <p className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">{user?.role} Profile</p>
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="profile-name" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Full Name</label>
        <div className="relative">
          <User className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-205 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="profile-email" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Email (Read Only)</label>
        <input
          id="profile-email"
          type="email"
          value={user?.email || ""}
          disabled
          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-xs text-slate-500 outline-none cursor-not-allowed opacity-50"
        />
      </div>

      <div className="pt-2">
        <motion.div whileTap={{ scale: 0.95 }} className="w-full">
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center space-x-1.5"
          >
            {success ? (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center space-x-1">
                <Check className="h-4 w-4 text-white" />
                <span>Saved Changes</span>
              </motion.span>
            ) : (
              <span>{loading ? "Saving..." : "Save Changes"}</span>
            )}
          </Button>
        </motion.div>
      </div>
    </form>
  );
}
export default ProfileForm;
