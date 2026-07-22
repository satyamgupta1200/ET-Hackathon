import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "../../components/common/PageHeader";
import { 
  Key, 
  Eye, 
  Flame, 
  AlertTriangle, 
  MapPin, 
  Bot, 
  FileText, 
  FileCheck, 
  Search, 
  CheckCircle,
  Database,
  Smartphone,
  Info
} from "lucide-react";

export function DemoGuidePage() {
  const credentials = [
    { role: "Admin", email: "admin@safevision.ai", pass: "SafeVision@123" },
    { role: "Officer", email: "officer@safevision.ai", pass: "SafeVision@123" },
    { role: "Worker", email: "worker@safevision.ai", pass: "SafeVision@123" },
    { role: "Auditor", email: "auditor@safevision.ai", pass: "SafeVision@123" },
  ];


  const realFeatures = [
    "MongoDB Database persistence",
    "JWT Authentication & Silent Cookie Refresh flow",
    "Socket.io live sensor broadcasts & instant alert streams",
    "Gemini AI LLM for risk narratives, copilot replies, and permit evaluations",
    "FAISS local Vector Index for search & citation of regulation PDFs",
    "Sensor Simulator firing real HTTP calls every 3-5s",
    "Alert thresholds monitoring & auto notification routing",
    "Audit Log capturing admin actions"
  ];

  const demoFeatures = [
    { title: "CCTV PPE Detections", desc: "Demonstration mode uses a real YOLO model to identify persons, and applies randomized compliance stats (70% Helmet, 80% Vest) as demo data." },
    { title: "SMS Alerts", desc: "Configured to mock log outputs only rather than using premium external APIs." },
    { title: "Email SMTP", desc: "Requires custom SMTP configuration inside settings to send actual emails; otherwise logs outgoing emails safely." },
    { title: "YOLO Inference weights", desc: "Runs general yolov8n weights model on the server container to run correctly without needing a GPU workstation." }
  ];

  return (
    <div className="space-y-8 font-sans max-w-6xl mx-auto pb-12 text-slate-100">
      <PageHeader 
        title="Judge Demo Walkthrough Guide" 
        subtitle="Step-by-step evaluation instructions to verify industrial safety AI pipeline"
      />

      {/* Login Credentials Box */}
      <Card className="p-6 bg-slate-900/40 border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center">
          <Key className="h-4 w-4 mr-2 text-indigo-400" /> Authorized Test Credentials
        </h3>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Log in with any of the accounts below to test role-restricted permissions. Officers, Workers, and Auditors have access to standard dashboards and copilots. Admin permissions are required to access Admin controls.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {credentials.map((cred) => (
            <div key={cred.role} className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">{cred.role}</span>
              <p className="text-xs text-white font-mono">{cred.email}</p>
              <p className="text-[10px] text-slate-500 font-mono">PW: {cred.pass}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Section 1: Quick Start (2 min) */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center">
          <span className="w-1.5 h-3 bg-indigo-500 rounded mr-2" /> Section 1: Quick Start Telemetry Loop (2 Min)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              num: "1",
              title: "Open Dashboard",
              desc: "Navigate to Dashboard to inspect the real-time KPI metrics cards and factory safety risk meters.",
              icon: Eye,
              to: "/app/dashboard"
            },
            {
              num: "2",
              title: "Inject Simulated Incident",
              desc: "Click 'Trigger Simulated Incident' (or use Simulator under Admin Controls) to inject a mock sequence.",
              icon: Flame,
              to: "/app/dashboard"
            },
            {
              num: "3",
              title: "Watch Alerts Feed",
              desc: "Go to Alerts Page. Within 30 seconds, a CRITICAL gas leak alert will populate dynamically.",
              icon: AlertTriangle,
              to: "/app/alerts"
            },
            {
              num: "4",
              title: "Inspect Heatmap",
              desc: "Open Factory Map. The Boiler Room layout region will turn red, visualizing the hazard zone.",
              icon: MapPin,
              to: "/app/heatmap"
            }
          ].map((step) => {
            const Icon = step.icon;
            return (
              <a href={step.to} key={step.num} className="block transition-all hover:scale-[1.02]">
                <Card className="p-5 bg-slate-900/40 hover:bg-slate-900 border-slate-900 flex flex-col justify-between space-y-4 h-full cursor-pointer">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[20px] font-extrabold text-slate-700 font-mono">0{step.num}</span>
                      <Icon className="h-5 w-5 text-indigo-400" />
                    </div>
                    <h4 className="text-xs font-bold text-white flex items-center justify-between">
                      <span>{step.title}</span>
                      <span className="text-[9px] bg-indigo-950 text-indigo-400 font-bold border border-indigo-900 rounded px-1.5 py-0.5">OPEN →</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                </Card>
              </a>
            );
          })}
        </div>
      </div>

      {/* Section 2: AI Features (3 min) */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center">
          <span className="w-1.5 h-3 bg-indigo-500 rounded mr-2" /> Section 2: AI Safety Features (3 Min)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            {
              num: "5",
              title: "Query Safety Copilot",
              desc: "Open Safety Copilot. Send: 'What PPE is required for confined space entry?'",
              icon: Bot,
              to: "/app/copilot"
            },
            {
              num: "6",
              title: "Verify RAG Citations",
              desc: "Hover or click on citation chips in the response pointing to crawled regulation documents.",
              icon: Search,
              to: "/app/copilot"
            },
            {
              num: "7",
              title: "Request Hot Work Permit",
              desc: "Go to Permits → New Permit. Request a 'Hot Work' activity in the Boiler Room zone.",
              icon: FileText,
              to: "/app/permits"
            },
            {
              num: "8",
              title: "Automated Compliance",
              desc: "Submit the permit. Within 30s, the AI reviews requirements and outputs structured decisions.",
              icon: FileCheck,
              to: "/app/permits"
            },
            {
              num: "9",
              title: "Root Cause Analysis",
              desc: "Go to any Incident under Incidents list, click 'Analyze Root Cause', and view the Gemini-generated reasoning.",
              icon: CheckCircle,
              to: "/app/incidents"
            }
          ].map((step) => {
            const Icon = step.icon;
            return (
              <a href={step.to} key={step.num} className="block transition-all hover:scale-[1.02]">
                <Card className="p-5 bg-slate-900/40 hover:bg-slate-900 border-slate-900 flex flex-col justify-between space-y-4 h-full cursor-pointer">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[20px] font-extrabold text-slate-700 font-mono">0{step.num}</span>
                      <Icon className="h-5 w-5 text-indigo-400" />
                    </div>
                    <h4 className="text-xs font-bold text-white flex items-center justify-between">
                      <span>{step.title}</span>
                      <span className="text-[9px] bg-indigo-950 text-indigo-400 font-bold border border-indigo-900 rounded px-1.5 py-0.5">OPEN →</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                </Card>
              </a>
            );
          })}
        </div>
      </div>

      {/* Section 3: What's Real vs Demo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6 bg-slate-900/40 border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center">
              <Database className="h-4 w-4 mr-2 text-emerald-400" /> What's Real
            </span>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] uppercase font-bold px-2 py-0.5">
              Production Real
            </Badge>
          </h3>
          <ul className="space-y-2 text-[11px] text-slate-300">
            {realFeatures.map((feat, i) => (
              <li key={i} className="flex items-start">
                <span className="inline-block text-emerald-400 mr-2 font-bold">✓</span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6 bg-slate-900/40 border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center">
              <Smartphone className="h-4 w-4 mr-2 text-amber-400" /> Demo Boundaries
            </span>
            <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] uppercase font-bold px-2 py-0.5">
              Demo Mode
            </Badge>
          </h3>
          <div className="space-y-3.5 text-[11px] text-slate-300">
            {demoFeatures.map((feat, i) => (
              <div key={i} className="space-y-0.5">
                <h5 className="font-bold text-slate-200 flex items-center">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full mr-2" />
                  {feat.title}
                </h5>
                <p className="text-slate-400 leading-relaxed pl-3.5">{feat.desc}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Section 4: Architecture */}
      <Card className="p-6 bg-slate-900/40 border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
          <Info className="h-4 w-4 mr-2 text-indigo-400" /> Monorepo & Pipeline Architecture
        </h3>
        <div className="flex flex-col items-center justify-center p-6 bg-slate-950 border border-slate-850 rounded-2xl">
          <svg className="w-full max-w-lg h-auto" viewBox="0 0 600 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* React Frontend */}
            <rect x="20" y="80" width="130" height="50" rx="8" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
            <text x="85" y="110" fill="#e2e8f0" fontSize="11" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">React (Web SPA)</text>

            {/* Express API */}
            <rect x="220" y="80" width="130" height="50" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <text x="285" y="110" fill="#e2e8f0" fontSize="11" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">Express Server API</text>

            {/* MongoDB */}
            <rect x="220" y="10" width="130" height="40" rx="8" fill="#022c22" stroke="#10b981" strokeWidth="2" />
            <text x="285" y="35" fill="#e2e8f0" fontSize="10" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">MongoDB Atlas DB</text>

            {/* FastAPI AI Engine */}
            <rect x="420" y="80" width="160" height="50" rx="8" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
            <text x="500" y="110" fill="#e2e8f0" fontSize="11" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">FastAPI AI Engine</text>

            {/* Google Gemini */}
            <rect x="440" y="10" width="120" height="40" rx="8" fill="#172554" stroke="#3b82f6" strokeWidth="2" />
            <text x="500" y="34" fill="#e2e8f0" fontSize="10" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">Google Gemini API</text>

            {/* FAISS Vector Store */}
            <rect x="440" y="170" width="120" height="40" rx="8" fill="#3b0764" stroke="#a855f7" strokeWidth="2" />
            <text x="500" y="194" fill="#e2e8f0" fontSize="10" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">FAISS Vector Index</text>

            {/* Arrows */}
            {/* React to Express */}
            <path d="M150 105 H220" stroke="#6366f1" strokeWidth="2" markerEnd="url(#arrow)" />
            {/* Express to MongoDB */}
            <path d="M285 80 V50" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrow)" />
            {/* Express to FastAPI */}
            <path d="M350 105 H420" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrow)" />
            {/* FastAPI to Gemini */}
            <path d="M500 80 V50" stroke="#3b82f6" strokeWidth="2" markerEnd="url(#arrow)" />
            {/* FastAPI to FAISS */}
            <path d="M500 130 V170" stroke="#a855f7" strokeWidth="2" markerEnd="url(#arrow)" />

            {/* Markers */}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#e2e8f0" />
              </marker>
            </defs>
          </svg>
        </div>
      </Card>
    </div>
  );
}
export default DemoGuidePage;
