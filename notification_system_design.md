# Notification System Design

## 1. Introduction

This system fetches campus notifications from a protected API, applies priority rules, and returns the top 10 most important notifications. It is designed to keep authentication, notification processing, and logging separate so the backend remains clean and reusable.

The main goal is to make sure important notifications like placements and results are shown before lower-priority event updates.

## 2. Authentication Flow

The API requires authentication before notifications can be fetched.

First, the client registers with the evaluation service and receives:

- `clientID`
- `clientSecret`

These credentials are stored safely in the `.env` file and are not committed to Git.

To authenticate, the backend sends a POST request to the auth API with:

- email
- name
- roll number
- access code
- clientID
- clientSecret

If the credentials are valid, the API returns an `access_token`. This token is required because the notification and logging APIs are protected.

## 3. Notification Fetching

After authentication, the backend calls the protected notifications API:

```text
GET /evaluation-service/notifications
```

The request includes the access token in the authorization header:

```text
Authorization: Bearer <access_token>
```

This ensures only authenticated clients can access the notification data.

## 4. Priority Logic

Each notification has a type, message, ID, and timestamp.

The priority order is:

```text
Placement > Result > Event
```

This means placement notifications are considered the most important, followed by result notifications, and then event notifications.

If two notifications have the same type, recency is used as the second priority. The notification with the newer timestamp is ranked higher.

## 5. Sorting Approach

The backend sorts notifications using two rules:

1. Compare notification type priority.
2. If the type priority is the same, compare timestamps.

Example:

- A newer `Placement` notification comes before an older `Placement`.
- Any `Placement` notification comes before a `Result` notification.
- Any `Result` notification comes before an `Event` notification.

After sorting, the backend returns only the first 10 notifications.

This approach is simple, readable, and works well for normal-sized notification lists.

## 6. Optimized Approach

For a larger notification list, a Min Heap can be used to keep only the top 10 notifications while processing data.

Instead of sorting the entire list, the backend can:

1. Process each notification one by one.
2. Insert it into a Min Heap based on priority and timestamp.
3. Keep the heap size limited to 10.
4. Remove the lowest-priority notification whenever the heap grows beyond 10.

This is efficient because it avoids sorting all notifications. It is useful when the API returns thousands of records, but for Stage 1, normal sorting is clean and sufficient.

## 7. Logging Middleware

The logging middleware provides a centralized logging function:

```js
Log(stack, level, packageName, message)
```

Instead of using `console.log` throughout the application, the backend calls this logging function.

In the real implementation, logs are sent to the protected logging API using:

```text
Authorization: Bearer <access_token>
Content-Type: application/json
```

Each log contains:

- stack
- level
- package
- message

Centralized logging makes the code cleaner and helps track important events such as authentication, notification fetching, successful processing, and errors.

## 8. Error Handling

The backend handles common failure cases such as:

- missing environment variables
- failed authentication
- missing `access_token`
- failed notification API request
- invalid API response format

Errors are logged using the logging middleware. This makes failures easier to debug and avoids scattering error messages across the codebase.

Logging failures should not crash the main notification flow. If the logging API fails, the backend can still continue handling the main request where possible.

## 9. Conclusion

The notification system is structured around a simple backend flow:

1. Authenticate with client credentials.
2. Fetch protected notification data.
3. Apply priority and recency rules.
4. Return the top 10 notifications.
5. Log important events through centralized middleware.

This design keeps the system practical, modular, and easy to extend later with frontend integration or optimized heap-based processing.
