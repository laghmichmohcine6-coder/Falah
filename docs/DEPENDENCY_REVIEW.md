# Phase 01.2 completed dependency review

2026-11-26. The founder installed the reviewed updates. The agent verified installed manifests, lockfile, engine/peer requirements and full post-upgrade runtime/tooling behavior. No additional package upgrade, override, force install or blanket script approval was performed.

## Verified versions

| Component                        | Before             | Installed and locked | Validation                                                             |
| -------------------------------- | ------------------ | -------------------- | ---------------------------------------------------------------------- |
| Node / npm                       | 24.22.1 / 11.19.1  | Retained             | Compatible with installed engines.                                     |
| i18next                          | 25.10.10           | 26.3.4               | react-i18next 16.6.6 accepts >=25.10.9; bilingual tests/browser pass.  |
| Vitest                           | 3.2.7              | 4.1.12               | Vite 7.3.8 and jsdom 27.4.0 work; 23 tests pass.                       |
| @vitest/mocker                   | 3.2.7              | 4.1.12               | Reviewed patched version installed transitively.                       |
| tinypool                         | 1.1.1              | Absent               | Zero lockfile records; removed through Vitest upgrade, not overridden. |
| ESLint                           | 9.39.5, deprecated | 10.15.0              | Native flat defineConfig and full lint pass.                           |
| @eslint/js                       | 9.39.5             | 10.0.1               | Peer ESLint ^10 fulfilled.                                             |
| typescript-eslint                | 8.74.0             | Retained             | ESLint ^8.57/^9/^10, TS >=4.8.4 <6.1; current TS 5.9.3.                |
| Hooks / Refresh plugins          | 7.1.1 / 0.4.26     | Retained             | Peers admit ESLint 10; no disabled rules.                              |
| React / React DOM                | 19.3.1 / 19.3.1    | Retained             | Testing Library 16.3.3 tests pass.                                     |
| Vite / TypeScript                | 7.3.8 / 5.9.3      | Retained             | Strict typecheck and production build pass.                            |
| esbuild / native Windows package | 0.28.2 / 0.28.2    | Retained             | Native transform, binary hash and production build pass.               |

Both root dependency range maps match package-lock.json. npm ls --depth=0 and npm ls --all --json exit 0; recursive problems list is empty. No invalid peers or unsupported dependency resolution was found. Other founder-resolved packages include Tailwind/@tailwindcss/vite 4.3.5, react-router 7.18.7, @types/node 24.19.4 and the four Fontsource packages 5.3.0; no independent agent upgrade was made.

## Migration outcome

The [i18next v26 migration](https://www.i18next.com/misc/migration-guide) removes legacy interpolation.format, initImmediate and showSupportNotice options. FALAH uses none; existing string keys and returnObjects calls work on 26.3.4. English/Arabic rendering, document direction, metadata and language persistence pass.

The [Vitest migration guide](https://vitest.dev/guide/migration/) was reviewed for v4 changes. FALAH uses ordinary jsdom/setupFiles/globals and vi.fn/spyOn; no removed custom pool/browser configuration applies. All 23 tests pass without modifying assertions or increasing timeouts. One first-run timeout under concurrent CPU-heavy checks is recorded in VALIDATION.md; the full unchanged serial rerun passed.

The [ESLint v10 migration](https://eslint.org/docs/latest/use/migrate-to-10.0.0) is complete for this configuration. Native defineConfig, recommended JavaScript and TypeScript settings, Hooks and Refresh rules execute successfully on 10.15.0. Strictness was not reduced.

## Security before and after, with provenance

The Phase 01.1 baseline audit reported four affected packages, two moderate and two critical. This included [mocker redirect traversal](https://github.com/advisories/GHSA-82fw-gwwq-j7x9), [manual mock injection](https://github.com/advisories/GHSA-qxg6-89mg-rqv8), [i18next inherited-object mutation](https://github.com/advisories/GHSA-6jcc-5g8w-32mx), and the two tinypool gadgets ([worker options](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3), [run options](https://github.com/advisories/GHSA-85c8-ppgw-ccpr)). The reviewed patched mocker/i18next versions are now installed and tinypool is absent.

**REPORTED PASS:** the founder executed npm audit after the upgrades and reported “found 0 vulnerabilities.” **BLOCKED:** the agent's attempted fresh audit could not reach the npm bulk-advisories endpoint. These results must not be conflated. Raw error: audits/phase-01-audit.json. Provenance and verified versions: audits/phase-01-provenance.json. No independent zero-vulnerability result is claimed. Zero known npm advisories does not guarantee complete application security.

Source/public review found no exposed-secret patterns, trackers, unsafe external anchors or dynamic HTML/code injection. Browser tests recorded no third-party requests, failed assets or console/page errors. These are bounded checks, not a penetration test. Continue reviewing new advisories during maintenance.

## esbuild review

Lockfile origin: `https://registry.npmjs.org/esbuild/-/esbuild-0.28.2.tgz`, integrity `sha512-HKVLS8dvII+xoKW9kmqxbRKrnWEXfJJr/FZhhJmiqIB0e053QNYFqOBouTMO/k5sID4MvCiUCvv8b9M4h32wIA==`. The matching optional native package is @esbuild/win32-x64 0.28.2 from the npm registry. These recorded origins/integrity values are not an independent publisher/signature attestation.

The inspected postinstall is `node install.js`. It finds the correct native package, can obtain a missing platform package as a fallback, validates the version, and may optimize the executable launcher on non-Windows systems. Downloaded binary fallbacks are checked against package-provided SHA-256 values. Current Windows binary SHA-256:

```text
c7bee37877d0aa6a046e52783fa0a2cf1a9ce5579d68bb3083bda99d4bff18ef
```

That hash matched the package's `esbuild.binaryHashes` entry. Calling transformSync on TypeScript succeeded and the Vite production build succeeded. There is no current functional need to approve or rerun this script.

Installed npm 11.19.1 documentation says allowScripts is advisory in this release: unreviewed scripts run by default and produce a warning. `ignore-scripts` is false; no project allowScripts entries were present. The read-only `npm.cmd approve-scripts --allow-scripts-pending --json` listed only esbuild@0.28.2. Warning status does not mean the binary was blocked or failed. No global setting was changed and no approval was executed.

If the founder chooses to record this specific review, the verified package-specific command for this npm version is `npm.cmd approve-scripts esbuild@0.28.2`. It pins approval to the reviewed installed version; it is optional here and requires explicit authorization before the agent executes it. Do not use --all or disable script policy. A future esbuild version needs its own review. See the installed npm docs under docs/content/commands/npm-approve-scripts.md and [npm package policy](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/).

## Completed handoff

The previously requested installation commands were executed successfully by the founder and their exact package versions have now been independently confirmed. No further package installation or script approval is required for this local phase. Follow VALIDATION.md to reproduce acceptance checks; refresh npm audit when registry access is available.
