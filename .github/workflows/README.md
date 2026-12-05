# GitHub Actions Workflows

This repository has CI, dependency/security analysis, and issue/pull request helpers. Root and backend dependencies are managed by separate npm lockfiles.

## Build, test, and security workflows

| Workflow | File | Trigger | Purpose |
| --- | --- | --- | --- |
| CI Pipeline | `ci.yml` | Pull requests to `main` or `develop` | Lint, frontend production build, frontend tests, and backend tests |
| CodeQL Advanced | `codeql.yml` | Push/PR to `main`, weekly | CodeQL JavaScript and JSX analysis |
| Trivy filesystem scan | `trivy.yml` | Push/PR to `main`, weekly, manual | Vulnerability, secret, and misconfiguration scan; high/critical findings fail |
| Semgrep | `semgrep.yml` | Push/PR to `main`, weekly | Static analysis |
| Dependency Review | `dependency-review.yml` | Pull requests to `main` or `develop` | Review introduced packages for high severity advisories |
| Dependency security audit | `pmd.yml` | Push/PR to `main`, weekly, manual | `npm audit` on root and server lockfiles; named `pmd.yml` for workflow history compatibility |
| SonarCloud analysis | `sonarcloud.yml` | Push/PR to `main`, manual | Optional SonarCloud quality/security analysis; Dependabot and fork PRs skip because secrets are unavailable |
| SonarQube Analysis (manual) | `sonarqube.yml` | Manual | Optional analysis against a separately configured SonarQube server |

CareSync currently has JavaScript and JSX source only, with no TypeScript files or `tsconfig.json`. CI therefore validates application syntax through ESLint, the CRA production build, tests, and CodeQL. PMD was removed because `src/main/java` does not exist; npm audit now checks both dependency manifests and lockfiles.

See [CI and Security Checks](../CONTRIBUTING_CI.md) for commands and required optional Sonar settings. The Dependabot auto-merge workflow was removed: it invoked `gh pr merge` without checking out a repository and had no safe, verified merge gate. Dependabot updates now require human review and passing checks.

## Repository automation

| Workflow | File | Trigger | Purpose |
| --- | --- | --- | --- |
| Greetings | `greetings.yml` | First issue or PR opened | Welcome message for first-time contributors |
| Pull Request Path Labels | `label.yml` | PR opened, reopened, or synchronized | Adds existing topic labels based on changed file paths without checking out PR code |
| Label Management | `label-management.yml` | Issue or PR opened | Adds the project label |
| Label Setup | `label-setup.yml` | Manual | Creates the documented repository labels if missing |
| Manual PR Triage & Label Fixer | `pr-labeler.yml` | Manual | Adds topical labels to unlabeled pull requests |
| Issue Welcome | `issue-welcome.yml` | Issue opened | Posts the issue welcome message |
| Pull Request Welcome | `pr-welcome.yml` | PR opened | Posts the pull request welcome message |
| Auto Review Request | `auto-review-request.yml` | PR opened | Requests the configured maintainer review |
| Issue Inactivity Monitor | `issue-inactivity-monitor.yml` | Hourly, manual | Reminds/unassigns on inactive assigned issues |
| Summarize new issues | `summary.yml` | Issue opened | Generates an issue summary |
