# 05 — Sol and Terra agent workflow — Branch lifecycle

## Goal
Adopt trunk-based development with main as the permanent branch and retire short-lived feature branches after verified merge.

## Track
Repository workflow and approved branch housekeeping.

## What Exists
- The original checkout is D:\Proj\Personal\ExpencesRecord.
- Completed features are reachable from main. Preferences and the workflow instructions are separate active features.
- Navigation and deductions were deferred because of older checkouts and Preview dependencies.

## What to Build
- Record one feature per branch and the verified merge and cleanup sequence in the shared task workflow. Link it from the Codex entry point.
- Delete only the seven approved merged local branches and six matching GitHub branches after checking the live refs and open pull requests.
- Retain main, active work, branches in use and any branch with unique commits or pending release verification.

## Acceptance Criteria
- [x] The shared policy defines branch creation, deletion and when to defer.
- [x] Cleanup leaves the retained refs and preserves main and both active features.
- [x] Content, links and whitespace checks pass. Application behavior stays unchanged.

## References
- [Task workflow](../../docs/methodology/task-workflow.md#branch-lifecycle)
- [Codex entry point](../../AGENTS.md)
- [Feature checklist](../sol-terra-agent-workflow-checklist.md)
