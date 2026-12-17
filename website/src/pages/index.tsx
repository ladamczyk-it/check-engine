import type { ReactNode } from 'react';

import Head from '@docusaurus/Head';
import { HomePage } from '@internal/docusaurus-theme/HomePage';
import frame from '@internal/docusaurus-theme/terminal-window.module.css';
import { TerminalWindow } from '@internal/docusaurus-theme/TerminalWindow';

const TITLE = 'Check Engine — engines.node compatibility CLI';

const DESCRIPTION =
  'Verify that your package.json engines.node is compatible with what your dependencies require, across every monorepo workspace, with a CI-friendly exit code.';

const FEATURES = [
  {
    title: 'Dependency-aware',
    description: (
      <>
        Compares your <code>engines.node</code> with every dependency&apos;s and names the ones that
        conflict, with the floor that satisfies them all.
      </>
    ),
  },
  {
    title: 'Monorepo ready',
    description: (
      <>
        Reads <code>workspaces</code> and reports each one before exiting once.
      </>
    ),
  },
  {
    title: 'Made for CI',
    description: (
      <>
        Exit code, <code>--json</code> report, <code>--quiet</code> mode and a Node LTS advisory.
      </>
    ),
  },
];

const OPENER = (
  <>
    Your <code>engines.node</code> is a promise your dependencies may not keep. Check Engine tests
    it against what they declare, before a user&apos;s install does.
  </>
);

const Home = (): ReactNode => (
  <HomePage
    features={FEATURES}
    heading="Check Engine: engines.node compatibility"
    install="npx -y @ladamczyk/check-engine"
    opener={OPENER}
  >
    <Head>
      <title>{TITLE}</title>
      <meta content={DESCRIPTION} name="description" />
      <meta content={TITLE} property="og:title" />
      <meta content={DESCRIPTION} property="og:description" />
    </Head>
    <TerminalWindow label="check-engine finding a conflict">
      <div className={frame.terminal}>
        <div className={frame.prompt}>$ npx -y @ladamczyk/check-engine --no-lts</div>
        <div>✖ . &gt;=18 (3 checked, 1 skipped)</div>
        <div>dependency requires floor</div>
        <div>cac &gt;=20.19.0 20.19.0</div>
        <div>required floor: 20.19.0</div>
      </div>
    </TerminalWindow>
  </HomePage>
);

export default Home;
