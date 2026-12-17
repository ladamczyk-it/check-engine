import { createConfig } from '@internal/docusaurus-theme/config';

import packageJson from '../package.json' with { type: 'json' };

export default createConfig({
  tool: 'check-engine',
  title: 'Check Engine',
  tagline: packageJson.description,
  version: packageJson.version,
});
