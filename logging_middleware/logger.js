const LOGS_API_URL = 'http://20.207.122.201/evaluation-service/logs';

let accessToken = null;

function setAccessToken(token) {
  accessToken = token;
}

async function Log(stack, level, packageName, message) {
  if (!accessToken) {
    return false;
  }

  try {
    const response = await fetch(LOGS_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        stack,
        level,
        package: packageName,
        message,
      }),
    });

    return response.ok;
  } catch {
    return false;
  }
}

module.exports = {
  Log,
  setAccessToken,
};
