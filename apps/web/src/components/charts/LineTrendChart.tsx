import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface LineTrendChartProps {
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      borderColor?: string;
      backgroundColor?: string;
    }[];
  };
  title?: string;
}

export function LineTrendChart({ data, title }: LineTrendChartProps) {
  const chartData: ChartData<"line"> = {
    labels: data.labels,
    datasets: data.datasets.map((d) => ({
      ...d,
      tension: 0.3,
      fill: false,
      pointRadius: 3,
      pointHoverRadius: 5,
    }))
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          color: "#94a3b8", // slate-400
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
    scales: {
      x: {
        grid: {
          color: "#1e293b" // slate-800
        },
        ticks: {
          color: "#94a3b8"
        }
      },
      y: {
        grid: {
          color: "#1e293b"
        },
        ticks: {
          color: "#94a3b8"
        }
      }
    }
  };

  return (
    <div className="h-64 w-full">
      <Line data={chartData} options={options} />
    </div>
  );
}
export default LineTrendChart;
