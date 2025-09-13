const reportModel = require("../models/reportModel");
const { AppError, NotFoundError } = require("../utils/errorUtil");

async function getMissionReport(missionId) {
  try {
    const report = await reportModel.getByMissionId(missionId);
    if (!report) throw new NotFoundError("Report not found", { missionId });
    return report;
  } catch (err) {
    throw wrapError(err, "reportService.getMissionReport");
  }
}

async function getSummaryReport() {
  try {
    return await reportModel.getSummary();
  } catch (err) {
    throw wrapError(err, "reportService.getSummaryReport");
  }
}

function wrapError(err, service) {
  if (!(err instanceof Error)) {
    return new AppError("Unhandled error", 500, true, { service, raw: err });
  }
  if (!(err instanceof AppError)) {
    return new AppError("Unexpected error", 500, true, { service, raw: err });
  }
  return err;
}

module.exports = { getMissionReport, getSummaryReport };
