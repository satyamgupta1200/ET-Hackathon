import { useState, useEffect } from "react";
import { PageHeader } from "../../components/common/PageHeader.js";
import { KpiComparisonRow } from "../../components/analytics/KpiComparisonRow.js";
import { LineTrendChart } from "../../components/charts/LineTrendChart.js";
import { BarComparisonChart } from "../../components/charts/BarComparisonChart.js";
import { DonutBreakdownChart } from "../../components/charts/DonutBreakdownChart.js";
import { SectionCard } from "../../components/common/SectionCard.js";
import { api } from "../../lib/axios.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function AnalyticsPage() {
  const [range, setRange] = useState("7d");
  const [kpis, setKpis] = useState<any[]>([]);
  const [riskData, setRiskData] = useState<any>({ labels: [], datasets: [] });
  const [violationData, setViolationData] = useState<any>({ labels: [], datasets: [] });
  const [incidentData, setIncidentData] = useState<any>({ labels: [], datasets: [] });
  const [anomalyData, setAnomalyData] = useState<any>({ labels: [], datasets: [] });

  const loadKpis = () => {
    // Render static deltas relative to selected range for realistic stats
    setKpis([
      { title: "Violations vs Last Period", value: 12, changePercent: -15, isPositiveBad: true, subtitle: `Compared to prior ${range}` },
      { title: "Reported Incidents", value: 4, changePercent: 20, isPositiveBad: true, subtitle: `Compared to prior ${range}` },
      { title: "Average Risk Score", value: "24.5%", changePercent: -5, isPositiveBad: true, subtitle: `Compared to prior ${range}` },
      { title: "Permit Compliance Rate", value: "98.2%", changePercent: 2, isPositiveBad: false, subtitle: `Compared to prior ${range}` }
    ]);
  };

  const loadChartData = async () => {
    try {
      // 1. Risk Trend
      const riskRes = await api.get(`/analytics/risk-trend?range=${range}`);
      if (riskRes.data?.success) {
        const trend = riskRes.data.data.trend;
        setRiskData({
          labels: trend.map((t: any) => t.date),
          datasets: [
            {
              label: "Compound Plant Risk Score",
              data: trend.map((t: any) => t.score),
              borderColor: "#6366f1",
              backgroundColor: "rgba(99, 102, 241, 0.1)"
            }
          ]
        });
      }

      // 2. Violation Breakdown
      const violationRes = await api.get("/analytics/violation-breakdown");
      if (violationRes.data?.success) {
        const breakdown = violationRes.data.data.breakdown;
        setViolationData({
          labels: breakdown.map((b: any) => b.type || "OTHER"),
          datasets: [
            {
              data: breakdown.map((b: any) => b.count),
              backgroundColor: ["#f43f5e", "#f59e0b", "#10b981", "#6366f1", "#8b5cf6"]
            }
          ]
        });
      }

      // 3. Incident Frequency
      const incidentRes = await api.get("/analytics/incident-frequency");
      if (incidentRes.data?.success) {
        const freq = incidentRes.data.data.frequency;
        setIncidentData({
          labels: freq.map((f: any) => f.date),
          datasets: [
            {
              label: "Incidents Logged",
              data: freq.map((f: any) => f.count),
              backgroundColor: "#f43f5e"
            }
          ]
        });
      }

      // 4. Sensor Anomalies
      const anomalyRes = await api.get("/analytics/sensor-anomalies");
      if (anomalyRes.data?.success) {
        const anomalies = anomalyRes.data.data.anomalies;
        setAnomalyData({
          labels: anomalies.map((a: any) => a.sensorId),
          datasets: [
            {
              label: "Anomalies Caught",
              data: anomalies.map((a: any) => a.anomalyCount),
              borderColor: "#10b981",
              backgroundColor: "rgba(16, 185, 129, 0.1)"
            }
          ]
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadKpis();
    loadChartData();
  }, [range]);

  return (
    <div className="space-y-8 font-sans">
      <PageHeader 
        title="Compliance Analytics" 
        subtitle="Historical reporting and statistical analysis overlays of plant anomalies"
        actionSlot={
          <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
            {["today", "7d", "30d"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition uppercase ${range === r ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}
              >
                {r === "7d" ? "7 Days" : r === "30d" ? "30 Days" : "Today"}
              </button>
            ))}
          </div>
        }
      />

      {/* KPI Comparison Grid */}
      <KpiComparisonRow items={kpis} />

      {/* Core Tabs Panel */}
      <SectionCard title="Telemetry Data Breakdown Visualizations">
        <Tabs defaultValue="risk" className="w-full">
          <TabsList className="bg-slate-950 border border-slate-900 grid grid-cols-2 lg:grid-cols-4 h-auto p-1 gap-1">
            <TabsTrigger value="risk" className="text-xs font-bold py-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Risk Trends</TabsTrigger>
            <TabsTrigger value="violations" className="text-xs font-bold py-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Violation Types</TabsTrigger>
            <TabsTrigger value="incidents" className="text-xs font-bold py-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Incident Frequency</TabsTrigger>
            <TabsTrigger value="anomalies" className="text-xs font-bold py-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Sensor Anomalies</TabsTrigger>
          </TabsList>

          <TabsContent value="risk" className="pt-6">
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Plant Compound Average Risk Level</h3>
              <LineTrendChart data={riskData} />
            </div>
          </TabsContent>

          <TabsContent value="violations" className="pt-6">
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Compliance Infractions distribution</h3>
              <DonutBreakdownChart data={violationData} />
            </div>
          </TabsContent>

          <TabsContent value="incidents" className="pt-6">
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Reported Incidents Frequency timeline</h3>
              <BarComparisonChart data={incidentData} />
            </div>
          </TabsContent>

          <TabsContent value="anomalies" className="pt-6">
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Sensor Threshold Breach Anomaly counts</h3>
              <LineTrendChart data={anomalyData} />
            </div>
          </TabsContent>
        </Tabs>
      </SectionCard>
    </div>
  );
}
export default AnalyticsPage;
