# Case Studies

Real problems from my QA work, written without employer code, internal names or endpoints.
The runnable suites in this repo show the same techniques against public practice apps.

---

## 1. SaaS platform with third-party integrations: QA Lead (current role)

**Context.** A SaaS platform whose orders and payments flow through several third-party systems and back. It has web, mobile and in-store device front ends.

**What I own.** Test strategy and release quality, a small QA team, and the automation stack: Maestro for mobile and device UI, Bruno and Python for API and integration tests, and AI-assisted triage with Claude Code.

### 1a. Root cause by differential testing
- **Symptom.** After a release, one order type showed the wrong payment status in a downstream system. The first explanation was "it's on the other side".
- **What I did.** I compared the payloads of the broken order type and a working one field by field, then placed a dozen controlled orders that varied one field at a time.
- **Result.** One field that should not have been sent for that order type was proven to be the cause. The fix shipped the next day.
- **Technique.** Differential testing: hold everything constant, vary one input, compare payloads.

### 1b. Making payment flows testable
- **Problem.** High-frequency pay-and-refund regression with real test cards was not sustainable, and some payment flows could not be regression tested end to end.
- **What I did.** I wrote the requirement and worked with developers on a switch that stubs only the external charge and keeps the rest of the flow real. I made sure it covered refunds and saved-card and new-card paths.
- **Result.** Full order → pay → refund regression became repeatable.
- **Technique.** Designing for testability: stub at the boundary, keep the system under test real.

### 1c. Testability built into the UI library
- Added stable automation IDs to a shared UI component library, so Maestro flows target IDs instead of fragile text or coordinates. Added batch screenshot comparison across devices and configurations.

### 1d. Process and data
- Tracked production incidents and process issues as tickets and sent periodic summaries to engineering, product and leadership. Showing root causes with data, such as a missing design review or misread requirements, is how new review steps actually got adopted.
- Led QA for a large data migration. I aligned PM and engineering on one set of rules first, then verified at scale with automated database checks rather than spot checks.

### 1e. AI-assisted QA
- Set up a team of Claude Code agents in VS Code, with separate agents for test design, execution, root-cause analysis and independent review of each change. See [ai-assisted-testing.md](ai-assisted-testing.md).
- Used AI to locate root causes from logs and diffs, and to draft health probes faster than a manual first pass.

---

## 2. Alibaba.com: SDET & test owner of several B2B business lines (2012 – 2022)

- **Testing took longer than development** on transaction projects. I built a one-stop testing platform (Angular + Java) that automated data preparation, test object creation, simulated transactions, DB result checks and one-click regression. It **cut testing time for later similar projects by 70%**.
- **Automation was too expensive to write.** I built a platform that wrapped API and DB calls into components that can be combined freely. Long-chain scenario tests could then be assembled with near-zero code. It was adopted by multiple departments after I shared it on the internal tech forum.
- **Release safety.** I wrote SQL consistency checks that ran before release and on a schedule after it, plus real-time comparison for high-risk money flows. The projects had **zero financial loss**.
- **800+ successful releases** across websites and mobile apps under Agile.

## 3. Huawei: Head of Tool Software Development, Intelligent Terminal (2011 – 2012)

- Ran carrier entry testing for phones going to a Japanese carrier. I optimized and documented the process, which **cut entry-test time by 60%** for every later Huawei phone at that carrier.
- Managed a 14-person team that wrote **3,800 Python automation scripts** for Huawei's first-generation smartphones.
- Built Huawei's **first mobile automation test lab**.
