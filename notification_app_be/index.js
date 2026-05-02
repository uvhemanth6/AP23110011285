require('dotenv').config();

const { Log, setAccessToken } = require('../logging_middleware/logger');

const AUTH_API_URL = 'http://20.207.122.201/evaluation-service/auth';
const NOTIFICATIONS_API_URL =
  'http://20.207.122.201/evaluation-service/notifications';

const TYPE_PRIORITY = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function getAuthPayload() {
  return {
    email: process.env.EVALUATION_EMAIL,
    name: process.env.EVALUATION_NAME,
    rollNo: process.env.EVALUATION_ROLL_NO,
    accessCode: process.env.EVALUATION_ACCESS_CODE,
    clientID: process.env.EVALUATION_CLIENT_ID,
    clientSecret: process.env.EVALUATION_CLIENT_SECRET,
  };
}

function validateAuthPayload(authPayload) {
  const missingFields = Object.entries(authPayload)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingFields.length > 0) {
    throw new Error(`Missing auth values: ${missingFields.join(', ')}`);
  }
}

async function authenticate() {
  const authPayload = getAuthPayload();
  validateAuthPayload(authPayload);

  const response = await fetch(AUTH_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(authPayload),
  });

  if (!response.ok) {
    throw new Error(`Auth request failed with status ${response.status}`);
  }

  const authData = await response.json();

  if (!authData.access_token) {
    throw new Error('Auth response did not include access_token');
  }

  return authData.access_token;
}

async function fetchNotifications(accessToken) {
  await Log('backend', 'info', 'handler', 'Fetching notifications');

  const response = await fetch(NOTIFICATIONS_API_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Notifications request failed with status ${response.status}`);
  }

  const notifications = await response.json();

  await Log('backend', 'info', 'handler', 'Notifications fetched successfully');

  return notifications;
}

function getTypePriority(notificationType) {
  return TYPE_PRIORITY[notificationType] || 0;
}

function getNotificationType(notification) {
  return notification.Type || notification.type;
}

function getNotificationTimestamp(notification) {
  return notification.Timestamp || notification.timestamp;
}

function getTopNotifications(notifications, limit = 10) {
  if (!Array.isArray(notifications)) {
    throw new Error('Invalid API response: expected notifications array');
  }

  return notifications
    .sort((firstNotification, secondNotification) => {
      // First sort by notification type priority:
      // Placement is highest, then Result, then Event.
      const priorityDifference =
        getTypePriority(getNotificationType(secondNotification)) -
        getTypePriority(getNotificationType(firstNotification));

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      // If type priority is same, sort by timestamp.
      // Newer notifications should appear before older notifications.
      return (
        new Date(getNotificationTimestamp(secondNotification)).getTime() -
        new Date(getNotificationTimestamp(firstNotification)).getTime()
      );
    })
    .slice(0, limit);
}

async function main() {
  let token = null;

  try {
    token = await authenticate();
    setAccessToken(token);

    await Log('backend', 'info', 'auth', 'Authentication successful');

    const notifications = await fetchNotifications(token);
    const topNotifications = getTopNotifications(notifications);

    await Log(
      'backend',
      'info',
      'handler',
      `Top ${topNotifications.length} notifications processed successfully`
    );

    return topNotifications;
  } catch (error) {
    if (token) {
      await Log(
        'backend',
        'error',
        'handler',
        `Error while processing notifications: ${error.message}`
      );
    }

    throw error;
  }
}

if (require.main === module) {
  main().catch(() => {
    process.exitCode = 1;
  });
}

module.exports = {
  authenticate,
  fetchNotifications,
  getTopNotifications,
  main,
};
