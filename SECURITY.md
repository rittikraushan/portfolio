# Security Policy

## Supported versions

This repository is a continuously deployed personal portfolio, not a versioned software product with multiple maintained release branches. Security fixes are targeted at the current maintained default branch and production deployment.

The production website is [rittikraushan.xyz](https://rittikraushan.xyz). Older commits, forks, preview builds, and abandoned branches are not independently maintained or guaranteed to receive security updates.

## Reporting a vulnerability

Please report security or privacy vulnerabilities privately so they can be investigated and addressed before public disclosure.

- **Preferred:** Open this repository on GitHub, navigate to **Security**, and select **Report a vulnerability** if private vulnerability reporting is enabled.
- **Alternative:** Email [rittik.raushan21@gmail.com](mailto:rittik.raushan21@gmail.com), with the subject `Security vulnerability report - Portfolio`.

If the GitHub reporting feature is unavailable, use email. Do not open a public issue or pull request containing vulnerability details, credentials, or sensitive evidence.

A useful report includes:

- A clear description of the issue and its potential impact.
- The affected page, URL, component, configuration, or dependency, including relevant versions or commit references when known.
- Minimal reproducible steps and the expected versus observed behavior.
- Relevant screenshots or logs, with credentials and personal information redacted.
- A suggested mitigation, if one is known.

Please share only the minimum evidence necessary to reproduce the issue. Do not send working credentials or private user information.

## Scope

Reports may cover vulnerabilities in the portfolio's own source code, production deployment, or repository automation, including:

- Client-side injection, unsafe links, cross-site scripting, or malicious external data handling.
- Exposure of secrets, sensitive information, or unintended publicly accessible assets.
- Misconfigured security headers, content security policy, or deployment rules that create a concrete security risk.
- Vulnerable dependencies with a demonstrated or plausible impact on this project.
- GitHub Actions security, dependency supply-chain risks, or unintended workflow permissions.
- Privacy issues introduced by portfolio functionality or its handling of third-party data.

Third-party services, GitHub itself, Cloudflare, and external project websites are outside this project's testing scope unless a vulnerability is caused by the portfolio's own integration. Report vulnerabilities in those services through their respective security reporting programs.

Generic scanner findings, cosmetic defects, performance concerns, and missing optional headers without a demonstrated security impact are generally better suited to ordinary issue reporting. They may still be useful when accompanied by specific evidence of a security risk.

## Responsible testing

Use a local copy of the repository whenever possible. If testing the live portfolio, restrict activity to low-impact, non-destructive verification of the issue.

- Do not perform denial-of-service testing, automated high-volume scanning, social engineering, or unauthorized access.
- Do not access, modify, extract, or retain data that is not yours, and do not target other users or third-party infrastructure.
- Do not exploit a vulnerability beyond what is needed to demonstrate its existence safely.
- Stop testing and notify the maintainer if sensitive information becomes accessible.
- Do not publicly disclose vulnerability details while remediation or coordinated disclosure is in progress.

This policy is not permission to test systems outside the maintainer's control or to bypass applicable laws or third-party terms.

## Handling and coordinated disclosure

Reports will be reviewed on a reasonable-effort basis. The maintainer may request additional details, verify reproducibility and impact, assess priority, and prepare a fix or mitigation when appropriate.

The intended process is to:

1. Acknowledge and triage the report privately.
2. Investigate its scope and impact.
3. Develop and verify an appropriate fix or mitigation.
4. Coordinate disclosure with the reporter where appropriate.

This is a personal project; there is no guaranteed response time, remediation SLA, or paid bug bounty program. Credit may be provided with the reporter's consent when appropriate.

## Security maintenance

The project uses GitHub Actions for build and regression checks, Dependabot for dependency update proposals, and Cloudflare Pages security headers in `public/_headers`. These controls help reduce risk but do not guarantee the absence of vulnerabilities. Report any suspected weakness privately using the process above.
