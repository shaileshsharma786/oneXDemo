# 1X Hub MFE Contract

## Runtime registration

Add an entry to `onex-hub/public/runtime-config.js`; no 1X Hub source change is required.

```javascript
window.__ONEX_RUNTIME_CONFIG__ = {
  environment: 'dev',
  mfes: {
    'new-mfe': {
      entry: 'https://storage.googleapis.com/bucket/v1/1.0.0/new-mfe.js',
      route: '/new-mfe'
    }
  },
  applications: [
    {
      id: 'new-mfe',
      name: 'New MFE',
      category: 'Operations',
      description: 'Application description',
      last: 'Not opened',
      accent: '#1477c5',
      route: '/new-mfe'
    }
  ]
};
```

## Lifecycle exports

Every MFE must export single-spa-compatible lifecycle functions:

```ts
export async function bootstrap(props: MfeProps): Promise<void> {}
export async function mount(props: MfeProps): Promise<void> {}
export async function unmount(props: MfeProps): Promise<void> {}
```

## Hub-provided mount contract

The Hub provides a generic mount element and no MFE-specific DOM ID:

```ts
interface MfeProps {
  mfeName: string;
  route: string;
  mountElement: HTMLElement;
  mountElementId: string;
}
```

Mount an MFE by using `props.mountElement`:

```tsx
export async function mount(props: MfeProps) {
  createRoot(props.mountElement).render(<App />);
}
```

Unmount should release the React root and MFE-owned resources. It must not search for or reference another MFE's container.

## Backward compatibility

A string entry remains supported:

```javascript
mfes: {
  'new-mfe': 'https://example.com/new-mfe.js'
}
```

The route defaults to `/<mfe-id>` when `route` is omitted.
