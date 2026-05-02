function logger(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
}

module.exports = logger;

/*
Example usage:

const logger = require('./logging_middleware/logger');

logger('Notification service started');
*/
