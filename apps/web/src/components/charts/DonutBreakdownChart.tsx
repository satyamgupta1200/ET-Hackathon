import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

interface DonutBreakdownChartProps {
  data: {
    labels: string[];
    datasets: {
      data: number[];
      backgroundColor?: string[];
      borderColor?: string[];
      borderWidth?: number;
    }[];
  };
  title?: string;
}

export function DonutBreakdownChart({ data, title }: DonutBreakdownChartProps) {
  const chartData: ChartData<"doughnut"> = {
    labels: data.labels,
    datasets: data.datasets.map((d) => ({
      borderWidth: 1,
      borderColor: "#0f172a", // slate-900 border
      ...d
    }))
  };

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right" as const,
        labels: {
          color: "#94a3b8",
          font: {
            size: 11,
            weight: "bold"
          }
        }
      },
      title: {
        display: !!title,
        text: title || "",
        color: "#ffffff"
      }
    },
    cutout: "70%"
  };

  return (
    <div className="h-64 w-full flex items-center justify-center">
      <Doughnut data={chartData} options={options} />
    </div>
  );
}
export default DonutBreakdownChart;
