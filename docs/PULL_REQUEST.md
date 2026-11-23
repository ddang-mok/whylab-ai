# Establish WhyLab AI project foundation

The repository previously contained only a README and ignore rules. This change adds a working Korean-first Next.js foundation with a five-stage learning roadmap, generic instrument names and explicit planned-feature labels. It separates deterministic SI-unit calculations from presentation and server-only AI tutoring; reflection stays disabled by default.

Includes strict TypeScript, Tailwind, Recharts, Lucide, Vitest/Playwright, source-verification policy, safety rules, architecture and development checklist. No hardware-specific specifications, real device transport, SCPI or full platform are implemented.

Validation: npm ci, six model unit tests, strict typecheck, production build and two production-server Playwright checks passed. Browser tests used system Chromium because managed downloads were blocked. Live provider calls and verified manufacturer specifications are deferred.
