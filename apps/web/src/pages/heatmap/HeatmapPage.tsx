import { useState, useEffect } from "react";
import { MapContainer, ImageOverlay } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { PageHeader } from "../../components/common/PageHeader.js";
import { ZoneMarker } from "../../components/heatmap/ZoneMarker.js";
import { HeatmapLegend } from "../../components/heatmap/HeatmapLegend.js";
import { ZoneDetailPanel } from "../../components/heatmap/ZoneDetailPanel.js";
import { FACTORY_ZONES } from "../../lib/factoryZones.js";
import { api } from "../../lib/axios.js";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw } from "lucide-react";

const bounds: L.LatLngBoundsExpression = [[0, 0], [600, 800]];

export function HeatmapPage() {
  const [zones, setZones] = useState<any[]>([]);
  const [selectedZone, setSelectedZone] = useState<any | null>(null);
  const [mode, setMode] = useState<"live" | "historical">("live");
  
  // Historical playback controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // 1x, 5x, 10x
  const [historyProgress, setHistoryProgress] = useState(0);

  // Load zones list with initial details
  const loadZonesData = async () => {
    try {
      const res = await api.get("/risk/current");
      if (res.data?.success) {
        // Map backend zones to coordinate points in factoryZones.ts
        const mapped = res.data.data.zones.map((z: any) => {
          const cfg = FACTORY_ZONES[z.zoneId] || { x: 300, y: 400, name: z.zoneName, description: "" };
          return {
            ...z,
            ...cfg
          };
        });
        setZones(mapped);
        
        if (selectedZone) {
          const updatedSelected = mapped.find((mz: any) => mz.zoneId === selectedZone.zoneId);
          if (updatedSelected) setSelectedZone(updatedSelected);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (mode === "live") {
      loadZonesData();
      const interval = setInterval(loadZonesData, 10000);
      return () => clearInterval(interval);
    }
  }, [mode]);

  // Handle historical simulation tick loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (mode === "historical" && isPlaying) {
      timer = setInterval(() => {
        setHistoryProgress((p) => {
          const next = p + playbackSpeed;
          if (next >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return next;
        });

        // Simulate risk scores fluctuating historically
        setZones((prevZones) => 
          prevZones.map((z) => ({
            ...z,
            riskScore: Math.max(10, Math.min(95, z.riskScore + (Math.random() - 0.5) * 15))
          }))
        );
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [mode, isPlaying, playbackSpeed]);

  const handleResetPlayback = () => {
    setHistoryProgress(0);
    setIsPlaying(false);
    loadZonesData();
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[500px] border border-slate-900 rounded-2xl overflow-hidden shadow-2xl relative bg-slate-950 font-sans">
      <div className="flex-1 flex flex-col justify-between p-6">
        <PageHeader 
          title="Factory Safety Heatmap" 
          subtitle="Real-time compound risk overlays mapped to coordinate positions"
          actionSlot={
            <div className="flex space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <Button 
                onClick={() => setMode("live")} 
                size="sm" 
                variant={mode === "live" ? "default" : "ghost"}
                className={mode === "live" ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "text-slate-400 hover:text-white"}
              >
                Live Feed
              </Button>
              <Button 
                onClick={() => setMode("historical")} 
                size="sm" 
                variant={mode === "historical" ? "default" : "ghost"}
                className={mode === "historical" ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "text-slate-400 hover:text-white"}
              >
                Historical Replay
              </Button>
            </div>
          }
        />

        {/* Map Container panel */}
        <div className="flex-1 rounded-xl border border-slate-900 relative overflow-hidden bg-slate-950 min-h-[350px]">
          <MapContainer 
            crs={L.CRS.Simple} 
            bounds={bounds} 
            style={{ height: "100%", width: "100%", zIndex: 10 }}
            maxZoom={2}
            minZoom={-1}
            zoomSnap={0.5}
          >
            <ImageOverlay url="/factory-floor-plan.svg" bounds={bounds} />
            {zones.map((zone) => (
              <ZoneMarker 
                key={zone.zoneId} 
                zone={zone} 
                onClick={() => setSelectedZone(zone)} 
              />
            ))}
          </MapContainer>
        </div>

        {/* Footer controls: Legend + Replay sliders */}
        <div className="mt-6 flex flex-col md:flex-row justify-between items-center gap-4 z-20">
          <HeatmapLegend />

          {mode === "historical" && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-4 w-full md:w-auto shadow-lg">
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-indigo-400 hover:text-white border border-slate-800"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>

              <button 
                onClick={handleResetPlayback}
                className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400 font-bold">Speed:</span>
                <select 
                  value={playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                  className="bg-slate-950 text-xs text-indigo-400 font-bold border border-slate-800 rounded px-2 py-1 outline-none"
                >
                  <option value={1}>1x</option>
                  <option value={5}>5x</option>
                  <option value={10}>10x</option>
                </select>
              </div>

              <div className="flex-1 md:w-32">
                <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${historyProgress}%` }}
                  ></div>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-bold">{historyProgress}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Side drawer panel */}
      {selectedZone && (
        <div className="z-30 h-full">
          <ZoneDetailPanel zone={selectedZone} onClose={() => setSelectedZone(null)} />
        </div>
      )}
    </div>
  );
}
export default HeatmapPage;
