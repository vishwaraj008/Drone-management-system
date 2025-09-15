import { useEffect, useState } from "react";
import MissionReportDetail from "./MissionReportDetail";

interface Report {
  id: number;
  mission_id: number;
  duration: string;
  distance_km: number;
  coverage_area: number;
  avg_battery_used: number;
  created_at: string;
}

export default function ReportTable() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token"); // 👈 token must exist
        if (!token) {
          console.error("⚠️ No token found");
          return;
        }

        // 1. Fetch all missions
        const missionsRes = await fetch("http://localhost:3000/api/missions", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!missionsRes.ok) throw new Error("Failed to fetch missions");
        const missions = await missionsRes.json();

        // 2. For each mission → try to fetch its report
        const reportsWithData: Report[] = [];
        for (const m of missions) {
          try {
            const reportRes = await fetch(
              `http://localhost:3000/api/reports/mission/${m.id}`,
              {
                headers: {
                  "Authorization": `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              }
            );

            if (reportRes.ok) {
              const data = await reportRes.json();
              reportsWithData.push({ ...data, mission_id: m.id });
            }
          } catch (err) {
            console.warn(`⚠️ No report for mission ${m.id}`);
          }
        }

        setReports(reportsWithData);
      } catch (err) {
        console.error("❌ Failed to fetch reports", err);
      }
    })();
  }, []);

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 text-left text-xs uppercase text-gray-500">
          <tr>
            <th className="p-3">Mission</th>
            <th className="p-3">Duration</th>
            <th className="p-3">Distance (km)</th>
            <th className="p-3">Coverage (m²)</th>
            <th className="p-3">Battery Used (%)</th>
            <th className="p-3">Generated</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr
              key={r.id}
              className="border-t hover:bg-gray-50 cursor-pointer"
              onClick={() => setSelectedReport(r)}
            >
              <td className="p-3">{r.mission_id}</td>
              <td className="p-3">{r.duration}</td>
              <td className="p-3">{r.distance_km?.toFixed(2)}</td>
              <td className="p-3">{r.coverage_area}</td>
              <td className="p-3">{r.avg_battery_used?.toFixed(1)}</td>
              <td className="p-3">
                {new Date(r.created_at).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✅ Detail modal/panel */}
      {selectedReport && (
        <MissionReportDetail
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      )}
    </div>
  );
}
