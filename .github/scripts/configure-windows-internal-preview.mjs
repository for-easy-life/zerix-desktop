// Windows unsigned mode requires file-owned mandatory-policy metadata.
// Reserve .invalid domains to keep CI previews disconnected from real services.
import { writeFileSync } from 'node:fs'
const lines = [
  'DSH_DESKTOP_APP_ID=com.zerix.internal-preview',
  'DSH_DESKTOP_AUTO_UPDATE_ENV=test',
  'DSH_DESKTOP_MANDATORY_UPDATE_TEST_ORIGIN=https://preview.invalid',
  `DSH_DESKTOP_MANDATORY_UPDATE_CONFIG='${JSON.stringify({ allowedAuthOrigins: ['https://login.invalid'] })}'`,
]
writeFileSync('apps/desktop/.env.windows', `${lines.join('\n')}\n`, { mode: 0o600 })
console.log('Configured Windows internal-only .invalid origins; no release credentials')
