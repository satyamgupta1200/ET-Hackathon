import { Marker } from "react-leaflet";
import L from "leaflet";
import { riskColor } from "../../lib/risk.js";
import { RiskLevel } from "shared-types";

interface ZoneMarkerProps {
  zone: any;
  onClick: () => void;
}

export function ZoneMarker({ zone, onClick }: ZoneMarkerProps) {
  const score = zone.score ?? zone.riskScore ?? 0;
  const rawLevel = zone.level ?? zone.riskLevel ?? "SAFE";
  // Normalize level enum mapping
  const level = rawLevel === "SAFE" ? RiskLevel.SAFE :
                rawLevel === "LOW" ? RiskLevel.LOW :
                rawLevel === "MODERATE" ? RiskLevel.MODERATE :
                rawLevel === "HIGH" ? RiskLevel.HIGH : RiskLevel.CRITICAL;
  const color = riskColor(level);

  // Size of marker scales with score (min 20px, max 60px)
  const size = Math.max(20, Math.min(60, 20 + (score / 100) * 40));

  const customIcon = L.divIcon({
    className: "custom-zone-marker",
    html: `
      <div 
        style="
          background-color: ${color};
          width: ${size}px;
          height: ${size}px;
          border-radius: 50%;
          border: 3px solid rgba(255,255,255,0.8);
          box-shadow: 0 0 15px ${color};
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 900;
          font-size: ${size > 35 ? "10px" : "0px"};
        "
        class="animate-pulse"
      >
        ${score.toFixed(0)}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });

  return (
    <Marker 
      position={[zone.x, zone.y]} 
      icon={customIcon}
      eventHandlers={{
        click: onClick
      }}
    />
  );
}
export default ZoneMarker;
