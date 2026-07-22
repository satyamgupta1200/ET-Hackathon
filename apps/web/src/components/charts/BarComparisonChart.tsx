import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BarComparisonChartProps {
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor?: string;
    }[];
  };
  title?: string;
}

export function BarComparisonChart({ data, title }: BarComparisonChartProps) {
  const chartData: ChartData<"bar"> = {
    labels: data.labels,
    datasets: data.datasets.map((d) => ({
      ...d,
      borderRadius: 4
    }))
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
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
    scales: {
      x: {
        grid: {
          color: "#1e293b"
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
      <Bar data={chartData} options={options} />
    </div>
  );
}
export default BarComparisonChart;
