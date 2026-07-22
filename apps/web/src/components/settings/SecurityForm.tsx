import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";

export function SecurityForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setSuccess(false);

    // Client-side validations
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      setPasswordError("Password must contain at least one uppercase letter.");
      return;
    }
    if (!/[0-9]/.test(newPassword)) {
      setPasswordError("Password must contain at least one number.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.patch("/users/me/password", {
        currentPassword,
        newPassword
      });
      if (res.data?.success) {
        toast.success("Password updated successfully!");
        setSuccess(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => setSuccess(false), 2000);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || "Incorrect current password.";
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="current-pass" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Current Password</label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            id="current-pass"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-205 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="new-pass" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">New Password</label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            id="new-pass"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-205 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="confirm-pass" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Confirm New Password</label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            id="confirm-pass"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-205 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {passwordError && (
        <p id="password-error-message" className="text-rose-455 text-[10px] font-bold" role="alert">
          {passwordError}
        </p>
      )}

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
                <span>Password Saved</span>
              </motion.span>
            ) : (
              <span>{loading ? "Updating..." : "Update Password"}</span>
            )}
          </Button>
        </motion.div>
      </div>
    </form>
  );
}
export default SecurityForm;
