import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "../components/layout/Sidebar.js";
import { Header } from "../components/layout/Header.js";
import { ProtectedRoute } from "../components/routing/ProtectedRoute.js";
import { ChatbotLauncher } from "../components/chatbot/ChatbotLauncher.js";
import { ErrorBoundary } from "../components/common/ErrorBoundary.js";

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebar-collapsed");
    return saved ? JSON.parse(saved) : false;
  });

  const toggleSidebar = () => {
    setCollapsed((prev: boolean) => {
      localStorage.setItem("sidebar-collapsed", JSON.stringify(!prev));
      return !prev;
    });
  };

  const isDemoGuide = window.location.pathname.endsWith("/demo-guide");

  const layout = (
    <div className="min-h-screen bg-slate-950 font-sans flex text-slate-100">
      {/* Sidebar Navigation */}
      <Sidebar collapsed={collapsed} toggleSidebar={toggleSidebar} />

      {/* Core Layout Right-side Panel */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header toggleSidebar={toggleSidebar} />

        {/* Main Outlet Container */}
        <main id="main-content" className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );

  return (
    <>
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-indigo-650 text-white px-4 py-2 rounded-xl font-bold z-50 shadow-lg shadow-indigo-500/20"
      >
        Skip to Main Content
      </a>

      {isDemoGuide ? layout : <ProtectedRoute>{layout}</ProtectedRoute>}
      
      {/* Global floating safety copilot chat helper */}
      <ChatbotLauncher />
    </>
  );
}
