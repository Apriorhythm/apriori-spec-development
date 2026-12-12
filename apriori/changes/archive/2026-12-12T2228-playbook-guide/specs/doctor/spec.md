<!-- apriori-base: sha256:06b92356e64dae5a218cc5a3d7a6b09aa0838c4d5137a6adc16456960164e7b8 -->
# Delta — doctor (playbook-guide)

## ADDED Requirements

### Requirement: D2 names the playbook guide the runbook relies on when it is missing
D2 SHALL judge `apriori/guides/playbook.md` exactly as it judges the prototype-walk guide, and separately from it: when the installed runbook names that path and it is missing or not a regular file (judged by lstat, never following a symlink), D2 reports one finding naming that guide and the fix (`apriori update` installs a guide never installed; when update reports it missing, `apriori init --tools <t>` recreates it). A runbook that does not name the playbook guide — an older copy — raises no finding for it, present or not. Each guide the runbook names and the project lacks is its own finding.

#### Scenario: PB-03 doctor reports a missing playbook guide the runbook names, and nothing otherwise
- WHEN doctor runs on a healthy project whose runbook names both guides and both are present, then with the playbook guide deleted, then with a directory in its place, then with both guides deleted, then with the playbook guide deleted and a runbook copy that does not name it
- THEN the first is HEALTHY (exit 0) with no D2 finding; the second gives exactly one D2 finding naming `apriori/guides/playbook.md` as missing with a fix naming `apriori update`, and none naming the prototype-walk guide; the third gives one finding saying it is not a regular file; the fourth gives one finding for each guide; the last gives none for the playbook guide

## Notes

D2's guide check becomes a loop over the guides the tool manages; the prototype-walk requirement (PW-03) is unchanged.
