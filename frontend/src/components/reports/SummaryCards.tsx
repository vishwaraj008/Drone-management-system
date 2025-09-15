interface SummaryProps {
  summary: {
    total_missions: number;
    total_distance: number;
    avg_duration: string;
    avg_battery_used: number;
  };
}

export default function SummaryCards({ summary }: SummaryProps) {
  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="bg-white shadow rounded-lg p-4">
        <p className="text-sm text-gray-500">Total Missions</p>
        <p className="text-xl font-bold">{summary.total_missions}</p>
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <p className="text-sm text-gray-500">Total Distance</p>
        <p className="text-xl font-bold">{summary.total_distance?.toFixed(2)} km</p>
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <p className="text-sm text-gray-500">Avg Duration</p>
        <p className="text-xl font-bold">{summary.avg_duration || "—"}</p>
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <p className="text-sm text-gray-500">Avg Battery Used</p>
        <p className="text-xl font-bold">{summary.avg_battery_used?.toFixed(1)}%</p>
      </div>
    </div>
  );
}
