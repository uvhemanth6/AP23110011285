const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '..', '.env'),
  quiet: true,
});

const REGISTER_API_URL = 'http://20.207.122.201/evaluation-service/register';
const AUTH_API_URL = 'http://20.207.122.201/evaluation-service/auth';

const REGISTRATION_DETAILS = {
  email: 'hemanth_ummadisetty@srmap.edu.in',
  name: 'UMMADISETTY VENKATA HEMANTH',
  mobileNo: '6303129828',
  githubUsername: 'https://github.com/uvhemanth6',
  rollNo: 'AP23110011285',
  accessCode: 'QkbpxH',
};

function getAuthPayload() {
  return {
    email: process.env.EMAIL,
    name: process.env.NAME,
    rollNo: process.env.ROLL_NO,
    accessCode: process.env.ACCESS_CODE,
    clientID: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
  };
}

function validateRequiredFields(payload, context) {
  const missingFields = Object.entries(payload)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingFields.length > 0) {
    throw new Error(`${context} missing fields: ${missingFields.join(', ')}`);
  }
}

async function parseJsonResponse(response, context) {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(`${context} returned an invalid JSON response`);
  }

  if (!response.ok) {
    throw new Error(
      `${context} failed with status ${response.status}: ${JSON.stringify(data)}`
    );
  }

  return data;
}

// Step 1: Register once to receive clientID and clientSecret.
async function registerClient() {
  const response = await fetch(REGISTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(REGISTRATION_DETAILS),
  });

  const registrationData = await parseJsonResponse(response, 'Registration');
  const { clientID, clientSecret } = registrationData;

  if (!clientID || !clientSecret) {
    throw new Error('Registration response did not include clientID/clientSecret');
  }

  return {
    clientID,
    clientSecret,
  };
}

// Step 2: Authenticate with stored client credentials and return access_token.
async function getAccessToken() {
  const authPayload = getAuthPayload();
  validateRequiredFields(authPayload, 'Authentication');

  const response = await fetch(AUTH_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(authPayload),
  });

  const authData = await parseJsonResponse(response, 'Authentication');

  if (!authData.access_token) {
    throw new Error('Authentication response did not include access_token');
  }

  return authData.access_token;
}

// Usage helper for any protected API call that needs Authorization header.
async function fetchWithAuth(url, options = {}) {
  const token = await getAccessToken();

  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
}

module.exports = {
  fetchWithAuth,
  getAccessToken,
  registerClient,
};
