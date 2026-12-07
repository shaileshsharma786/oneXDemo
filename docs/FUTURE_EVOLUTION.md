# Future Evolution

## Thread integration

Publish `@thread/react`, `@thread/tokens`, and `@thread/styles` through an approved npm registry. Migrate CSS variables to tokens and replace demo controls with governed components. Add Storybook and visual/accessibility gates.

## UI Factory and Figma

Represent Figma components through Code Connect mappings. Generate only approved component metadata and keep human review for every generated implementation.

## Resolver service

Introduce a version resolver endpoint that returns immutable MFE URLs by environment, MFE name, release channel, and capability. The Hub should tolerate a resolver outage by using a bounded local manifest cache.

## Bobbin

Bobbin remains optional. The root shell can add a server-side Bobbin/Fastify boundary later, but static MFE hosting remains valid. Authentication/session proxying and enterprise API routing can be introduced without changing MFE source contracts.

## CI/CD

Prefer one workflow per MFE plus one Hub workflow. Version assets immutably and update the manifest only after build, test, security, and accessibility gates pass.
