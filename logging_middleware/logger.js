const logs = [];

async function Log(stack, level, packageName, message) {
  const logEntry = {
    stack,
    level,
    package: packageName,
    message,
    timestamp: new Date().toISOString(),
  };

  logs.push(logEntry);

  // Mock mode: simulate centralized logging locally because evaluator
  // credentials are unavailable. In production, this function would POST
  // logEntry to the logs API using Authorization: Bearer <access_token>.
  process.stdout.write(
    `[${logEntry.timestamp}] ${level.toUpperCase()} ${stack}/${packageName}: ${message}\n`
  );

  return logEntry;
}

function getLogs() {
  return logs;
}

module.exports = {
  Log,
  getLogs,
};
