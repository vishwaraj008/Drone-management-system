import React from "react";
import missionService from "../../services/missionService";

interface ControlPanelProps {
  missionId: number;
  status: string;
  onAction?: (action: "pause" | "resume" | "abort") => Promise<void> | void;
}

export default function ControlPanel({ missionId, status, onAction }: ControlPanelProps) {
  async function handle(action: "pause" | "resume" | "abort") {
    try {
      if (action === "pause") {
        await missionService.pauseMission(missionId);
      } else if (action === "resume") {
        await missionService.resumeMission(missionId);
      } else {
        await missionService.abortMission(missionId);
      }
      if (onAction) await onAction(action);
    } catch (err) {
      console.error(`Failed to ${action} mission`, err);
      // optionally show UI error here
    }
  }

  return (
    <div className="p-4 border rounded shadow bg-white flex gap-2">
      <button
        onClick={() => handle("pause")}
        disabled={status !== "in_progress"}
        className="px-3 py-1 bg-yellow-500 text-white rounded disabled:opacity-50"
      >
        Pause
      </button>

      <button
        onClick={() => handle("resume")}
        disabled={status !== "paused"}
        className="px-3 py-1 bg-green-600 text-white rounded disabled:opacity-50"
      >
        Resume
      </button>

      <button
        onClick={() => handle("abort")}
        disabled={status === "aborted" || status === "completed"}
        className="px-3 py-1 bg-red-600 text-white rounded disabled:opacity-50"
      >
        Abort
      </button>
    </div>
  );
}
