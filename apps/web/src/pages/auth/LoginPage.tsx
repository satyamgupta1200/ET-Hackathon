import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { api } from "../../lib/axios.js";
import { useAuthStore } from "../../store/authStore.js";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const response = await api.post("/auth/login", values);
      const { user, accessToken } = response.data.data;
      setAuth(user, accessToken);
      toast.success(`Welcome back, ${user.name}`);
      navigate("/app/dashboard");
    } catch (err: any) {
      console.error("Login submission error details:", err);
      const msg = err.response?.data?.error?.message || err.message || "Invalid credentials. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center lg:text-left space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Access Safety Portal</h2>
        <p className="text-slate-400 text-xs">Enter your authorization credentials below.</p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-900/50 text-rose-400 text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
          <input
            type="email"
            {...register("email")}
            placeholder="admin@safevision.ai"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          />
          {errors.email && <p className="text-rose-400 text-[10px] mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Security Password</label>
          <input
            type="password"
            {...register("password")}
            placeholder="••••••••"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          />
          {errors.password && <p className="text-rose-400 text-[10px] mt-1">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl shadow-lg shadow-indigo-500/20 text-sm transition-all"
        >
          {loading ? "Authenticating..." : "Sign In"}
        </button>
      </form>

      {/* Auto-fill buttons row for judges */}
      <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl space-y-3">
        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Auto-Fill Credentials (Judge Quick-Access)</span>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Admin Acc", email: "admin@safevision.ai", pass: "SafeVision@123" },
            { label: "Officer Acc", email: "officer@safevision.ai", pass: "SafeVision@123" },
            { label: "Worker Acc", email: "worker@safevision.ai", pass: "SafeVision@123" },
            { label: "Auditor Acc", email: "auditor@safevision.ai", pass: "SafeVision@123" }
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setValue("email", item.email, { shouldValidate: true });
                setValue("password", item.pass, { shouldValidate: true });
              }}
              className="text-[10px] font-bold bg-slate-950 hover:bg-indigo-650 text-indigo-400 hover:text-white border border-slate-800 hover:border-indigo-500 rounded-lg py-1.5 transition-all"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center text-xs pt-4 border-t border-slate-900">
        <Link to="/forgot-password" className="text-indigo-400 hover:underline">Forgot password?</Link>
        <Link to="/register" className="text-indigo-400 hover:underline">Request account</Link>
      </div>
    </div>
  );
}
export default LoginPage;
