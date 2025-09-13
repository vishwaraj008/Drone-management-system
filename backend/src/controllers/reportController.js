const reportService = require("../services/reportService");
const { AppError, NotFoundError } = require("../utils/errorUtil");

async function getMissionReport(req, res, next) {
  try {
    const report = await reportService.getMissionReport(req.params.id);
    if (!report) {
      throw new NotFoundError("Report not found", {
        controller: "reportController.getMissionReport",
        id: req.params.id,
      });
    }
    res.json(report);
  } catch (err) {
    handleError(err, next, "reportController.getMissionReport");
  }
}

async function getSummaryReport(req, res, next) {
  try {
    const summary = await reportService.getSummaryReport();
    res.json(summary);
  } catch (err) {
    handleError(err, next, "reportController.getSummaryReport");
  }
}

function handleError(err, next, controller) {
  if (!(err instanceof Error)) {
    return next(new AppError("Unhandled error", 500, true, { controller, raw: err }));
  }
  if (!(err instanceof AppError)) {
    return next(new AppError("Unexpected error", 500, true, { controller, raw: err }));
  }
  return next(err);
}

module.exports = { getMissionReport, getSummaryReport };
