# CI/CD Runbook & Rollback Guide

This document catalogs automated validation tests, deploy pipeline rules, and rollback procedures.

## Verification Pipeline (CI)
On every pull request, GitHub Actions runs the checking workflows:
- Validates syntax and linting checks.
- Runs frontend unit tests with Vitest.
- Executes API unit and integration tests with in-memory databases.
- Runs AI engine tests using pytest.
- If any stage fails, the deployment trigger is blocked.

## Rollback Procedure (CD)
If a production deployment introduces critical regressions:
1. Locate the last successful commit in GitHub history.
2. In the Vercel dashboard:
   - Navigate to the project's deployments list.
   - Find the successful commit build, click `...`, and select **Promote to Production**.
3. In the Render dashboard:
   - Go to `safevision-api` and `safevision-ai-engine` services.
   - Under **Deployments**, select the historical commit that succeeded and select **Rollback to this version**.
4. Investigate logs locally using `docker compose` to resolve before push.
