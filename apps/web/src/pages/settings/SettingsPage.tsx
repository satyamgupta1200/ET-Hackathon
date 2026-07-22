import { useState } from "react";
import { PageHeader } from "../../components/common/PageHeader.js";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileForm } from "../../components/settings/ProfileForm.js";
import { SecurityForm } from "../../components/settings/SecurityForm.js";
import { NotificationPreferencesForm } from "../../components/settings/NotificationPreferencesForm.js";
import { Shield, User, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="space-y-6 font-sans">
      <PageHeader
        title="Settings & Configurations"
        subtitle="Manage your personnel credentials, interface appearances, and notification rules"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-slate-900 border border-slate-800 grid grid-cols-2 md:grid-cols-3 p-1 h-auto mb-6 gap-1">
          <TabsTrigger
            value="profile"
            className="text-[10px] py-2.5 font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/20 transition-all"
          >
            <User className="h-3.5 w-3.5 mr-1.5" /> Profile
          </TabsTrigger>
          <TabsTrigger
            value="security"
            className="text-[10px] py-2.5 font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/20 transition-all"
          >
            <Shield className="h-3.5 w-3.5 mr-1.5" /> Security
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="text-[10px] py-2.5 font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/20 transition-all"
          >
            <Bell className="h-3.5 w-3.5 mr-1.5" /> Notifications
          </TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          {/* Tab 1: Profile */}
          {activeTab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4 max-w-2xl">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center">
                  <User className="h-4 w-4 mr-2 text-indigo-400" /> User Profile Information
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Update your display name and manage your avatar. Your email address is tied to your account and cannot be changed.
                </p>
                <ProfileForm />
              </Card>
            </motion.div>
          )}

          {/* Tab 2: Security */}
          {activeTab === "security" && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4 max-w-2xl">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center">
                  <Shield className="h-4 w-4 mr-2 text-indigo-400" /> Password Security Settings
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Change your password. Minimum 8 characters with at least one uppercase letter and one number.
                </p>
                <SecurityForm />
              </Card>
            </motion.div>
          )}

          {/* Tab 3: Notifications */}
          {activeTab === "notifications" && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center">
                  <Bell className="h-4 w-4 mr-2 text-indigo-400" /> Alert Signalling Preferences
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Configure which alert severity levels trigger notifications across each delivery channel.
                </p>
                <NotificationPreferencesForm />
              </Card>
            </motion.div>
          )}

        </AnimatePresence>
      </Tabs>
    </div>
  );
}
export default SettingsPage;
