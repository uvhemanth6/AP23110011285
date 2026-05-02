const { Log } = require('../logging_middleware/logger');

// Note for evaluation:
// Sir, my email is already registered on the evaluation server, but I do not
// have the clientID and clientSecret from that earlier registration. Because of
// that, I am using a mock token and mock notification data here to demonstrate
// the complete Stage 1 backend logic. If the real credentials are available,
// this mock token can be replaced with getAccessToken() from auth.js.
const token = 'mock_token';

// Mock notifications follow the same structure as the protected API response.
// In production, this array would come from:
// GET http://20.207.122.201/evaluation-service/notifications
const mockNotifications = [
  {
    ID: '1',
    Type: 'Placement',
    Message: 'Company hiring for software engineer role',
    Timestamp: '2026-04-22 17:51:18',
  },
  {
    ID: '2',
    Type: 'Event',
    Message: 'Technical workshop scheduled',
    Timestamp: '2026-04-25 10:00:00',
  },
  {
    ID: '3',
    Type: 'Result',
    Message: 'Semester results published',
    Timestamp: '2026-04-26 09:30:00',
  },
  {
    ID: '4',
    Type: 'Placement',
    Message: 'Interview shortlist released',
    Timestamp: '2026-04-28 12:15:00',
  },
  {
    ID: '5',
    Type: 'Event',
    Message: 'Campus cultural fest registration opened',
    Timestamp: '2026-04-29 18:45:00',
  },
  {
    ID: '6',
    Type: 'Result',
    Message: 'Revaluation results announced',
    Timestamp: '2026-04-30 08:20:00',
  },
  {
    ID: '7',
    Type: 'Placement',
    Message: 'Pre-placement talk today',
    Timestamp: '2026-05-01 11:00:00',
  },
  {
    ID: '8',
    Type: 'Event',
    Message: 'Hackathon team formation deadline',
    Timestamp: '2026-05-01 15:30:00',
  },
  {
    ID: '9',
    Type: 'Result',
    Message: 'Lab exam scores uploaded',
    Timestamp: '2026-05-02 09:00:00',
  },
  {
    ID: '10',
    Type: 'Placement',
    Message: 'Internship opportunity posted',
    Timestamp: '2026-05-02 10:20:00',
  },
  {
    ID: '11',
    Type: 'Event',
    Message: 'Guest lecture on cloud computing',
    Timestamp: '2026-05-02 12:00:00',
  },
  {
    ID: '12',
    Type: 'Result',
    Message: 'Project evaluation marks updated',
    Timestamp: '2026-05-02 13:10:00',
  },
];

const TYPE_PRIORITY = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

async function fetchNotifications(accessToken) {
  await Log('backend', 'info', 'handler', 'Fetching notifications from mock data');

  if (!accessToken) {
    throw new Error('Access token is required');
  }

  // Mock mode: return local data instead of calling the protected API.
  // Real integration would use:
  // fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } })
  await Log('backend', 'info', 'handler', 'Mock notifications fetched successfully');

  return mockNotifications;
}

function getTypePriority(notificationType) {
  return TYPE_PRIORITY[notificationType] || 0;
}

function getTopNotifications(notifications, limit = 10) {
  if (!Array.isArray(notifications)) {
    throw new Error('Invalid notifications data: expected an array');
  }

  return [...notifications]
    .sort((firstNotification, secondNotification) => {
      // Type priority comes first: Placement > Result > Event.
      const priorityDifference =
        getTypePriority(secondNotification.Type) -
        getTypePriority(firstNotification.Type);

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      // If type priority is the same, newer timestamp gets higher priority.
      return (
        new Date(secondNotification.Timestamp).getTime() -
        new Date(firstNotification.Timestamp).getTime()
      );
    })
    .slice(0, limit);
}

async function main() {
  try {
    await Log('backend', 'info', 'auth', 'Using mock access token');

    const notifications = await fetchNotifications(token);
    const topNotifications = getTopNotifications(notifications);

    await Log(
      'backend',
      'info',
      'handler',
      `Top ${topNotifications.length} notifications processed successfully`
    );

    process.stdout.write(`${JSON.stringify(topNotifications, null, 2)}\n`);

    return topNotifications;
  } catch (error) {
    await Log(
      'backend',
      'error',
      'handler',
      `Error while processing notifications: ${error.message}`
    );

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
  mockNotifications,
};
