# Micro-Frontend Guidelines

## MFE ownership

Each MFE owns:
- Its repository
- Its package and build configuration
- Its routes beneath a Hub-approved namespace
- Its domain data contracts
- Its independent test and deployment pipeline

## Lifecycle contract

Export `bootstrap`, `mount`, and `unmount`. Mount into the mount element supplied by the app shell. Abort requests during unmount and remove event listeners.

## Communication

Use the shared event bus for loose UI notifications only:
- `mfe:navigate`
- `auth:changed`
- `theme:changed`
- `mfe:notification`

Do not use direct DOM or global React state from another MFE.

## State

- Authentication and profile belong to the Hub and are passed or resolved through a shared provider.
- Theme belongs to the design-system/provider package.
- Domain state belongs to the MFE.

## Failure behavior

The Hub must show a retryable unavailable state if an MFE cannot be loaded. Network retries use exponential backoff and one explicit retry action. Never leave a blank mount region.
