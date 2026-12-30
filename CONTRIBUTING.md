# Contributing to TimeLens

For historical materials use the in-app contribution form. Do not put private submissions or credentials into Git.

For software changes, branch from main, install with npm ci, add focused tests and run npm test, npm run typecheck, npm run lint and npm run build. Check both languages, mobile and keyboard controls, light and dark themes and reduced motion. Add citations, license terms and date precision to curated data. Do not promote search results to verified records automatically.

Review the [architecture](documentation/architecture.md) before extending the schema. A new provider must use approved API access, fixed request destinations, timeouts and an explicit unavailable state.
