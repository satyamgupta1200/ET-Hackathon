import { useState, useEffect } from "react";
import { PageHeader } from "../../components/common/PageHeader.js";
import { SensorGrid } from "../../components/sensors/SensorGrid.js";
import { useSensorSocket } from "../../hooks/useSensorSocket.js";
import { api } from "../../lib/axios.js";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function SensorsPage() {
  const [sensors, setSensors] = useState<any[]>([]);
  const [activeTypeFilter, setActiveTypeFilter] = useState("ALL");
  const [activeStatusFilter, setActiveStatusFilter] = useState("ALL");
  const [selectedSensor, setSelectedSensor] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  
  const liveReadings = useSensorSocket();

  useEffect(() => {
    api.get("/sensors").then((res) => {
      if (res.data?.success && Array.isArray(res.data.data)) {
        setSensors(res.data.data);
      }
    }).catch(() => {});
  }, []);

  const openHistoryModal = async (sensor: any) => {
    setSelectedSensor(sensor);
    setHistory([]);
    try {
      const res = await api.get(`/sensors/${sensor.sensorId}/history`);
      if (res.data?.success) {
        setHistory(res.data.data);
      }
    } catch (e) {}
  };

  // Merge live socket updates into initial sensors list
  const mergedSensors = (sensors || []).map((s) => {
    const liveUpdate = liveReadings.get(s.sensorId);
    if (liveUpdate) {
      return {
        ...s,
        lastReading: {
          ...s.lastReading,
          value: liveUpdate.value,
          status: liveUpdate.status,
          timestamp: liveUpdate.timestamp
        }
      };
    }
    return s;
  });

  const filteredSensors = mergedSensors.filter((s) => {
    const matchesType = activeTypeFilter === "ALL" || s.type.toUpperCase() === activeTypeFilter;
    const matchesStatus = activeStatusFilter === "ALL" || s.lastReading?.status === activeStatusFilter;
    return matchesType && matchesStatus;
  });

  const types = ["ALL", "GAS", "TEMPERATURE", "HUMIDITY", "PRESSURE", "SMOKE", "VIBRATION"];
  const statuses = ["ALL", "SAFE", "WARNING", "CRITICAL"];

  return (
    <div className="space-y-6 font-sans">
      <PageHeader title="Telemetry Nodes" subtitle="Monitor SCADA sensor values and historical compliance alerts" />

      {/* Filter Options */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
        <div className="flex flex-wrap gap-1.5">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTypeFilter === t ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400 hover:text-white"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Status:</span>
          <div className="flex space-x-1.5">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setActiveStatusFilter(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${activeStatusFilter === s ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400 hover:text-white"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <SensorGrid sensors={filteredSensors} onSelectSensor={openHistoryModal} />

      {/* Detail Modal Dialog */}
      <Dialog open={!!selectedSensor} onOpenChange={() => setSelectedSensor(null)}>
        <DialogContent className="bg-slate-900 text-slate-100 border-slate-800">
          <DialogHeader>
            <DialogTitle>{selectedSensor?.name} History</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Sensor ID: {selectedSensor?.sensorId} | Unit: {selectedSensor?.unit}
            </p>
            <div className="h-48 border border-slate-800 rounded-lg p-2 overflow-y-auto space-y-1 bg-slate-950 font-mono text-xs text-indigo-300">
              {history.length === 0 ? (
                <p className="text-slate-500 text-center py-12">No historical logs found.</p>
              ) : (
                history.map((h, idx) => (
                  <div key={idx} className="flex justify-between p-1 hover:bg-slate-900 rounded">
                    <span>{new Date(h.timestamp).toLocaleTimeString()}</span>
                    <span>{h.value} {selectedSensor?.unit}</span>
                    <span className={h.status === "CRITICAL" ? "text-rose-400" : h.status === "WARNING" ? "text-amber-400" : "text-emerald-400"}>
                      [{h.status}]
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default SensorsPage;
