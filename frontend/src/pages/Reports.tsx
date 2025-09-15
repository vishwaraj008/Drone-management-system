import { useEffect, useState } from "react";
import SummaryCards from "../components/reports/SummaryCards";
import ReportTable from "../components/reports/ReportTable";

export default function Reporting() {
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token"); // 👈 make sure you store JWT here after login
        if (!token) {
          console.error("⚠️ No token found in localStorage");
          return;
        }
        const res = await fetch("http://localhost:3000/api/reports/summary", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error("❌ Failed to fetch summary", err);
      }
    })();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Mission Reports</h1>

      {/* Summary cards */}
      {summary && <SummaryCards summary={summary} />}

      {/* Reports table */}
      <ReportTable />
    </div>
  );
}
