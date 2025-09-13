// Simple logger utility (can be replaced with Winston/Pino later)
function logInfo(message, data = null) {
  console.log(`ℹ️  INFO: ${message}`, data || "");
}

function logError(message, error = null) {
  console.error(`❌ ERROR: ${message}`, error || "");
}

function logSuccess(message, data = null) {
  console.log(`✅ SUCCESS: ${message}`, data || "");
}

module.exports = { logInfo, logError, logSuccess };
