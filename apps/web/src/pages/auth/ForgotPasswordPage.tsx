import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";

const forgotSchema = z.object({
  email: z.string().email("Invalid email address")
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema)
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await api.post("/auth/forgot-password", values);
      setSuccessMsg("Reset code has been sent to your email!");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error?.message || "Failed to trigger reset. Verify your email is registered.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center lg:text-left space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Recover Password</h2>
        <p className="text-slate-400 text-xs">Enter your email and we'll dispatch recovery instructions.</p>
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
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Registered Email</label>
          <input
            type="email"
            {...register("email")}
            placeholder="operator@safevision.ai"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          />
          {errors.email && <p className="text-rose-400 text-[10px] mt-1">{errors.email.message}</p>}
        </div>

        <Button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 shadow-lg shadow-indigo-500/20">
          {loading ? "Processing request..." : "Send Verification Link"}
        </Button>
      </form>

      <div className="text-center text-xs pt-4 border-t border-slate-900">
        <Link to="/login" className="text-indigo-400 hover:underline">Return to sign in</Link>
      </div>
    </div>
  );
}
export default ForgotPasswordPage;
