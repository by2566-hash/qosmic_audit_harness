# Coding-Agent Workflow

I use coding agents as delegated engineers, not autocomplete. The repo is the system of record: requirements, assumptions, commands, artifacts, eval outputs, and handoff notes all live in files so future agents can resume without relying on chat history.

My default loop is: read the contract, write the acceptance criteria, create a narrow plan, add tests or hard checks first, implement the smallest useful harness, run verification, then record residual risk. For ambiguous AI systems, I separate deterministic checks from model judgment early so the agent cannot hide basic contract failures behind polished prose.

I delegate aggressively when tasks are independent: one agent can research comparable harness patterns, another can inspect company/product context, and a worker can implement a bounded code slice. I keep shared write scopes small to avoid merge conflicts. I do not delegate final architecture judgment, external communication, security-sensitive actions, or anything where a subtle product assumption matters more than raw execution speed.

My tool stack is Codex/Claude-style coding agents, Playwright for browser evidence, Node/Python for quick harnesses, structured markdown specs, eval scripts, and project-level `AGENTS.md` files. I use custom instructions/skills when I want repeatable behavior: evidence discipline, test-first implementation, review checklists, report schemas, and autonomous failure memory.

For this take-home, the agent drove boilerplate-heavy implementation, report drafting from artifacts, and deterministic eval checks. I took the wheel on scope control, anti-bot ethics, eval-loop design, output bar calibration against `target_report.md`, and final report judgment.
