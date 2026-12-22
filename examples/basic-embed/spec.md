# Basic embed — spec

## Goal

The hello-world Liforma integration: mount a single experience with no host-side speech UI, lesson chrome, or custom turn logic.

## User flow

1. The page shows a lightweight image and Play button with `preview`.
2. Selecting Play loads the hosted player and requests a public session.
3. Follow the player prompts to start talking.

## Liforma integration

### SvelteKit

```svelte
<script>
  import { Experience } from '@liforma/client/svelte';
</script>

<Experience experienceId="exp_rpinb71g" preview />
```

### Next.js / React (Vite)

```tsx
'use client'; // Next.js only

import { Experience } from '@liforma/client/react';

export function Demo() {
  return <Experience experienceId="exp_rpinb71g" preview />;
}
```

Import from `@liforma/client/react` (not `/next` — that export is the authenticated session-route helper).

### Vanilla

```html
<script src="https://cdn.liforma.ai/sdk/v2/client.js"></script>
<liforma-experience experience-id="exp_rpinb71g" preview></liforma-experience>
```

## Required UI

- Full-viewport (or clearly sized) experience host
- No custom speak / listen controls — conversation mode uses the player defaults

## Experience

Default: `exp_rpinb71g` (London coffee barista).

## Frameworks

**Vanilla**, **SvelteKit**, **Next.js**, and **React (Vite)** — same experience and UX.

## Local port

`4001` (all frameworks share the port; run one at a time).
