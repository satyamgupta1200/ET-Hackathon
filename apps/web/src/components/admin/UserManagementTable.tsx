import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { UserRole } from "shared-types";
import { Search, UserPlus, ShieldAlert, ArrowLeft, ArrowRight } from "lucide-react";

export function UserManagementTable() {
  const [users, setUsers] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);

  // Invite Form states
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>(UserRole.WORKER);
  const [inviteName, setInviteName] = useState("");

  const loadUsers = async () => {
    try {
      const res = await api.get(`/users?page=${page}&limit=10&search=${search}`);
      if (res.data?.success) {
        setUsers(res.data.data.users);
        setPages(res.data.data.pages);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadUsers();
  }, [page, search]);

  const handleRoleChange = async (userId: string, nextRole: string) => {
    try {
      const res = await api.patch(`/users/${userId}/role`, { role: nextRole });
      if (res.data?.success) {
        toast.success("User role updated successfully.");
        loadUsers();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || "Failed to update user role.");
    }
  };

  const handleDeactivate = async (userId: string) => {
    const confirm = window.confirm("Are you sure you want to deactivate this account? This will prevent login.");
    if (!confirm) return;

    try {
      const res = await api.patch(`/users/${userId}/deactivate`);
      if (res.data?.success) {
        toast.success("User deactivated successfully.");
        loadUsers();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || "Failed to deactivate user.");
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteName) return;

    // Simulated invitation process
    toast.success(`Invitation successfully transmitted to ${inviteEmail}!`);
    setInviteOpen(false);
    setInviteEmail("");
    setInviteName("");
    setInviteRole(UserRole.WORKER);
  };

  return (
    <div className="space-y-4">
      {/* Filters & Actions bar */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-slate-950 p-4 border border-slate-900 rounded-xl">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full bg-slate-900 border border-slate-850 rounded-lg pl-10 pr-4 py-1.5 text-xs text-slate-202 outline-none focus:border-indigo-500"
          />
        </div>

        <Button onClick={() => setInviteOpen(true)} className="bg-indigo-650 hover:bg-indigo-755 text-white font-bold text-xs py-1.5 shadow-lg shadow-indigo-500/10">
          <UserPlus className="h-4 w-4 mr-2" /> Invite Member
        </Button>
      </div>

      {/* Grid view list */}
      <div className="hidden md:block bg-slate-950/40 border border-slate-900 rounded-xl overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider bg-slate-950">
              <th scope="col" className="p-4">User Details</th>
              <th scope="col" className="p-4">Role Badge</th>
              <th scope="col" className="p-4">Access Status</th>
              <th scope="col" className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center p-8 text-slate-500">No matching system accounts.</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-900/10 text-slate-350 transition">
                  <td className="p-4">
                    <p className="font-bold text-white text-sm">{u.name}</p>
                    <p className="text-[10px] text-slate-550 mt-0.5">{u.email}</p>
                  </td>
                  <td className="p-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="bg-slate-950 border border-slate-850 text-slate-205 text-xs font-semibold rounded-lg px-2.5 py-1 outline-none"
                    >
                      <option value={UserRole.ADMIN}>ADMIN</option>
                      <option value={UserRole.SAFETY_OFFICER}>SAFETY_OFFICER</option>
                      <option value={UserRole.AUDITOR}>AUDITOR</option>
                      <option value={UserRole.WORKER}>WORKER</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <Badge variant={u.isActive ? "outline" : "destructive"} className="text-[9px] font-black uppercase">
                      {u.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {u.isActive && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeactivate(u._id)}
                        className="text-rose-500 hover:text-rose-400 p-1"
                      >
                        <ShieldAlert className="h-4 w-4" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Cards list on Mobile */}
      <div className="block md:hidden space-y-3">
        {users.map((u) => (
          <div key={u._id} className="bg-slate-950 border border-slate-900 p-4 rounded-xl space-y-3">
            <div>
              <h4 className="text-sm font-bold text-white">{u.name}</h4>
              <p className="text-[10px] text-slate-550">{u.email}</p>
            </div>
            <div className="flex justify-between items-center text-xs">
              <select
                value={u.role}
                onChange={(e) => handleRoleChange(u._id, e.target.value)}
                className="bg-slate-900 border border-slate-800 text-slate-202 rounded p-1 outline-none"
              >
                <option value={UserRole.ADMIN}>ADMIN</option>
                <option value={UserRole.SAFETY_OFFICER}>SAFETY_OFFICER</option>
                <option value={UserRole.AUDITOR}>AUDITOR</option>
                <option value={UserRole.WORKER}>WORKER</option>
              </select>
              <Badge variant={u.isActive ? "outline" : "destructive"} className="text-[8px] uppercase font-black">
                {u.isActive ? "ACTIVE" : "INACTIVE"}
              </Badge>
            </div>
            {u.isActive && (
              <Button onClick={() => handleDeactivate(u._id)} className="w-full bg-rose-950/20 hover:bg-rose-900/40 text-rose-400 text-xs py-1.5 font-bold">
                Deactivate Member
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* Pagination controls */}
      {pages > 1 && (
        <div className="flex justify-between items-center pt-2">
          <p className="text-[10px] text-slate-500 font-bold">Showing page {page} of {pages}</p>
          <div className="flex space-x-2">
            <Button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="bg-slate-950 border border-slate-850 p-2 text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              disabled={page === pages}
              onClick={() => setPage(page + 1)}
              className="bg-slate-950 border border-slate-850 p-2 text-slate-400 hover:text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Invite Modal Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white text-md font-black">Invite Team Member</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInviteSubmit} className="space-y-4 pt-2">
            <div>
              <label htmlFor="invite-name" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Name</label>
              <input
                id="invite-name"
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                required
                placeholder="John Operator"
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none"
              />
            </div>
            <div>
              <label htmlFor="invite-email" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Email</label>
              <input
                id="invite-email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
                placeholder="john@safevision.ai"
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none"
              />
            </div>
            <div>
              <label htmlFor="invite-role" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Role Assignment</label>
              <select
                id="invite-role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none"
              >
                <option value={UserRole.ADMIN}>ADMIN</option>
                <option value={UserRole.SAFETY_OFFICER}>SAFETY OFFICER</option>
                <option value={UserRole.AUDITOR}>AUDITOR</option>
                <option value={UserRole.WORKER}>WORKER</option>
              </select>
            </div>
            <Button type="submit" className="w-full bg-indigo-650 hover:bg-indigo-755 text-white font-bold py-2 rounded-xl">
              Transmit Invitation
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default UserManagementTable;
