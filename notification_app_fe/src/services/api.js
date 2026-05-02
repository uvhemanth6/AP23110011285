const TYPE_PRIORITY = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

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

function getTimestampValue(notification) {
  return new Date(notification.Timestamp).getTime();
}

export function sortByPriority(notifications) {
  return [...notifications].sort((first, second) => {
    const priorityDifference =
      TYPE_PRIORITY[second.Type] - TYPE_PRIORITY[first.Type];

    if (priorityDifference !== 0) {
      return priorityDifference;
    }

    return getTimestampValue(second) - getTimestampValue(first);
  });
}

export function sortByRecency(notifications) {
  return [...notifications].sort(
    (first, second) => getTimestampValue(second) - getTimestampValue(first)
  );
}

export function filterNotifications(notifications, type) {
  if (!type || type === 'All') {
    return notifications;
  }

  return notifications.filter((notification) => notification.Type === type);
}

export function paginateNotifications(notifications, page, limit) {
  const startIndex = (page - 1) * limit;
  return notifications.slice(startIndex, startIndex + limit);
}

export async function fetchNotifications() {
  // Mock API simulation. When backend access is available, replace this with:
  // fetch('/api/notifications', { headers: { Authorization: `Bearer ${token}` } })
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(mockNotifications), 250);
  });
}

export async function fetchPriorityNotifications(limit = 10) {
  const notifications = await fetchNotifications();
  return sortByPriority(notifications).slice(0, limit);
}
