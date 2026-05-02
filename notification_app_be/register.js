const fs = require('fs');
const path = require('path');

const { registerClient } = require('./auth');

const ENV_FILE_PATH = path.resolve(__dirname, '..', '.env');

function upsertEnvValue(envContent, key, value) {
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, 'm');

  if (pattern.test(envContent)) {
    return envContent.replace(pattern, line);
  }

  return `${envContent.trimEnd()}\n${line}\n`;
}

async function main() {
  const { clientID, clientSecret } = await registerClient();

  const currentEnv = fs.existsSync(ENV_FILE_PATH)
    ? fs.readFileSync(ENV_FILE_PATH, 'utf8')
    : '';

  const updatedEnv = upsertEnvValue(
    upsertEnvValue(currentEnv, 'CLIENT_ID', clientID),
    'CLIENT_SECRET',
    clientSecret
  );

  fs.writeFileSync(ENV_FILE_PATH, updatedEnv);
}

if (require.main === module) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}

module.exports = {
  main,
};
