import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { UserRole } from "shared-types";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: "Please select a valid role" }) })
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: UserRole.WORKER
    }
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await api.post("/auth/register", values);
      setSuccessMsg("Account registration request submitted successfully! Redirecting...");
      setTimeout(() => {
        navigate("/login");
      }, 2500);
    } catch (err: any) {
      console.error("Register submission error details:", err);
      setErrorMsg(err.response?.data?.error?.message || err.message || "Failed to create account. Email may already be in use.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center lg:text-left space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Request Staff Access</h2>
        <p className="text-slate-400 text-xs">Fill out the credentials to request system enrollment.</p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-900/50 text-rose-400 text-xs">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-900/50 text-emerald-400 text-xs">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
          <input
            type="text"
            {...register("name")}
            placeholder="John Doe"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          />
          {errors.name && <p className="text-rose-400 text-[10px] mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
          <input
            type="email"
            {...register("email")}
            placeholder="worker@safevision.ai"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          />
          {errors.email && <p className="text-rose-400 text-[10px] mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
          <input
            type="password"
            {...register("password")}
            placeholder="••••••••"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          />
          {errors.password && <p className="text-rose-400 text-[10px] mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Staff Role Assignment</label>
          <select
            {...register("role")}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          >
            <option value={UserRole.WORKER}>Plant Operator (Worker)</option>
            <option value={UserRole.SAFETY_OFFICER}>Safety Officer</option>
            <option value={UserRole.ADMIN}>Administrator</option>
          </select>
          {errors.role && <p className="text-rose-400 text-[10px] mt-1">{errors.role.message}</p>}
        </div>

        <Button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 shadow-lg shadow-indigo-500/20">
          {loading ? "Registering account..." : "Submit Enrollment"}
        </Button>
      </form>

      <div className="text-center text-xs pt-4 border-t border-slate-900">
        <span className="text-slate-500">Already registered?</span> <Link to="/login" className="text-indigo-400 hover:underline">Log in</Link>
      </div>
    </div>
  );
}
export default RegisterPage;
