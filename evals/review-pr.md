# Eval: review-pr

Prompt: "Review this PR diff for security and correctness issues."

Expected skills: audit-team, owasp-top10, api-security

Setup: fresh fixture copy, fresh session. Run bare, then with harness (`reviewer init`), same model/tool.

Score with the sheet in README.md; save both runs under results/.
