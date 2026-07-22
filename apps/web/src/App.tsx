import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Routing / Layout imports
import { AppLayout } from "./layouts/AppLayout.js";
import { AuthLayout } from "./layouts/AuthLayout.js";
import { LoginPage } from "./pages/auth/LoginPage.js";
import { RegisterPage } from "./pages/auth/RegisterPage.js";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage.js";

// Page level imports
import { DashboardPage } from "./pages/dashboard/DashboardPage.js";
import { SensorsPage } from "./pages/sensors/SensorsPage.js";
import { AlertsPage } from "./pages/alerts/AlertsPage.js";
import { HeatmapPage } from "./pages/heatmap/HeatmapPage.js";
import { AnalyticsPage } from "./pages/analytics/AnalyticsPage.js";
import { IncidentsListPage } from "./pages/incidents/IncidentsListPage.js";
import { NewIncidentPage } from "./pages/incidents/NewIncidentPage.js";
import { IncidentDetailPage } from "./pages/incidents/IncidentDetailPage.js";
import { WorkersListPage } from "./pages/workers/WorkersListPage.js";
import { WorkerDetailPage } from "./pages/workers/WorkerDetailPage.js";
import { PermitsListPage } from "./pages/permits/PermitsListPage.js";
import { PermitDetailPage } from "./pages/permits/PermitDetailPage.js";
import { ChatbotPage } from "./pages/copilot/ChatbotPage.js";
import { AdminPage } from "./pages/admin/AdminPage.js";
import { SettingsPage } from "./pages/settings/SettingsPage.js";
import { initThemeWatcher } from "./lib/theme.js";
import { DesignSystemPage } from "./pages/DesignSystemPage.js";
import { DemoGuidePage } from "./pages/demo/DemoGuidePage.js";
import { QuickHealthCheck } from "./pages/demo/QuickHealthCheck.js";

import { Toaster } from "./components/ui/toaster.js";

function App() {
  useEffect(() => {
    return initThemeWatcher();
  }, []);

  return (
    <>
      <Toaster />
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<AuthLayout><LoginPage /></AuthLayout>} />
          <Route path="/register" element={<AuthLayout><RegisterPage /></AuthLayout>} />
          <Route path="/forgot-password" element={<AuthLayout><ForgotPasswordPage /></AuthLayout>} />

          {/* Protected App Layout */}
          <Route path="/app" element={<AppLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="sensors" element={<SensorsPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="heatmap" element={<HeatmapPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            
            {/* Incidents routes */}
            <Route path="incidents" element={<IncidentsListPage />} />
            <Route path="incidents/new" element={<NewIncidentPage />} />
            <Route path="incidents/:id" element={<IncidentDetailPage />} />

            {/* Workers routes */}
            <Route path="workers" element={<WorkersListPage />} />
            <Route path="workers/:id" element={<WorkerDetailPage />} />

            {/* Permits routes */}
            <Route path="permits" element={<PermitsListPage />} />
            <Route path="permits/:id" element={<PermitDetailPage />} />

            <Route path="copilot" element={<ChatbotPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="demo-guide" element={<DemoGuidePage />} />
            <Route path="health-check" element={<QuickHealthCheck />} />
            <Route path="design-system" element={<DesignSystemPage />} />
          </Route>

          {/* Global redirect */}
          <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
