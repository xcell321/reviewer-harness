# CI: regenerate + fail on diff (needs browser paste — not done)

The GitHub App cannot write .github/workflows/*. Paste this job into
.github/workflows/ci.yml via the GitHub web UI:

```yaml
  sync-diff:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: node bin/cli.js sync
      - run: git diff --exit-code
      - run: npm run check
```

Note: sync also rewrites .gitignore in this repo (harness gitignore block); that diff must be excluded or the block committed before this job can pass — needs user decision.
