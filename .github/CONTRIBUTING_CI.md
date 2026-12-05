# CI and Security Checks

## Automated checks

| Workflow | What it checks |
| --- | --- |
| `ci.yml` | ESLint, production frontend build, frontend tests, and backend tests |
| `codeql.yml` | Tracked JavaScript and JSX source with CodeQL |
| `trivy.yml` | Repository filesystem for vulnerabilities, secrets, and misconfiguration; high and critical findings fail the job |
| `semgrep.yml` | Semgrep static analysis |
| `dependency-review.yml` | New pull request dependencies with high severity advisories |
| `pmd.yml` | `npm audit` for root and backend lockfiles; PMD was not applicable because this repository has no Java source tree |
| `sonarcloud.yml` | SonarCloud analysis, except Dependabot and fork pull requests where GitHub does not provide repository secrets |
| `sonarqube.yml` | Manual SonarQube analysis for repositories with a configured SonarQube server |

The project currently contains JavaScript and JSX only. It has no TypeScript source files or `tsconfig.json`, so CI validates the frontend with its production build instead of invoking `tsc` without a project.

## Local checks

```bash
npm ci
npm run lint
CI=true npm run build
npm test -- --coverage --ci
npm ci --prefix server
npm test --prefix server -- --runInBand
npm audit --audit-level=high
npm audit --prefix server --audit-level=high
```

## Optional Sonar configuration

To run the SonarCloud workflow on a same-repository pull request or on `main`, configure:

| Setting | Type | Purpose |
| --- | --- | --- |
| `SONAR_TOKEN` | Actions secret | Authentication to SonarCloud |
| `SONAR_ORGANIZATION` | Actions repository variable | SonarCloud organization key |

The project key is maintained in `sonar-project.properties`. The workflow reports a clear configuration error if the token or organization variable is missing. Dependabot and fork pull requests skip this optional job because their tokens cannot access those secrets; CI, CodeQL, Semgrep, Trivy, and dependency review still run.

The SonarQube workflow is manual because it requires a separate SonarQube server. To use it, configure the `SONAR_TOKEN` and `SONAR_HOST_URL` secrets and `SONAR_PROJECT_KEY` repository variable. It is not a substitute for the automated SonarCloud job.

## Workflow safety and scope

- Dependabot pull requests require review and are not automatically merged. The previous auto-merge workflow had no checkout for its `gh pr merge` command and did not establish a safe merge gate.
- The pull request path-label workflow uses trusted workflow code and the GitHub API; it does not check out or execute pull request code.
- The first-interaction workflow runs only when an issue or pull request is opened.
- PMD was replaced because the repository contains no Java sources and the configured release lookup fails. The replacement audits both npm lockfiles, including development dependencies.
