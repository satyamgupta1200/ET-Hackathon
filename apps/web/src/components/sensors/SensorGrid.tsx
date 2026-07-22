import React from "react";
import { SensorCard } from "./SensorCard.js";

interface SensorGridProps {
  sensors: any[];
  onSelectSensor: (sensor: any) => void;
}

export const SensorGrid = React.memo(({ sensors, onSelectSensor }: SensorGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {sensors.map((sensor) => (
        <SensorCard 
          key={sensor._id} 
          sensor={sensor} 
          onClick={() => onSelectSensor(sensor)} 
        />
      ))}
    </div>
  );
});
