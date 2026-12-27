# EX1 AIR — Recovery Lab

**An original public-safe portfolio simulation by Ryan Alexander Cole.** This project demonstrates a practical reliability pattern: distinguish staged work from committed progress, handle interruptions explicitly, replay an event journal, and resume on an alternate fictional device.

## Try the demonstration
[Launch the live demo](https://aiseventhecreator.github.io/ex1-air-recovery-demo/) or open index.html in a modern browser. No install, server, account or external dependency is required. Stage and commit the first step, stage a second step, simulate an interruption, recover on the alternate device, and continue. Export a checkpoint and restore it with the file picker.

## Architecture
- engine.js: pure state transitions and deterministic journal replay.
- app.js: local interface, localStorage, JSON export and validated restore.
- index.html / style.css: responsive interface.
- engine.test.js: reproducible Node test suite (run `node --test engine.test.js`).

The simulation deliberately has four fictional tasks and two fictional devices. An interruption discards only uncommitted work. Each event is validated before replay. A simple FNV-1a checksum detects ordinary corruption, not malicious alteration; an attacker can recompute it. The bounded journal rejects invalid sequences as well as checksum mismatch.

## Evidence and limits

21 Node engine tests passed. Live Chrome check confirmed stage and commit, simulated interruption with committed progress retained, alternate-device recovery, reload persistence and completion of all four steps. Browser import/export UI and cross-browser/mobile validation remain untested.
This is a separate educational prototype, not the private AIR implementation, and not a real remote-control, scheduler, backup, security or disaster-recovery product. No actual device access, operating-system execution, credentials, external calls, private operational details or real customer data. Local storage is unencrypted. AI-assisted implementation and testing; no independent audit or customer outcome is claimed. The test results verify the simulation engine, not real failover reliability.

