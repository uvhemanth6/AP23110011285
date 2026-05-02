const { getAccessToken } = require('./auth');
const { Log, setAccessToken } = require('../logging_middleware/logger');

const NOTIFICATIONS_API_URL =
  'http://20.207.122.201/evaluation-service/notifications';

const TYPE_PRIORITY = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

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
    token = await getAccessToken();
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
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}

module.exports = {
  fetchNotifications,
  getTopNotifications,
  main,
};
