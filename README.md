# Lit SFC Playground

Create Lit web components in `.lit` files that keep the HTML template, TypeScript logic, and optional CSS together. The local Vite plugin compiles these blocks into a `LitElement` class.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The playground renders [`my-element.lit`](src/my-element.lit), which includes a [demo of conditional rendering and lists](src/directive-demo.lit).

Run `npm run build` to create the production bundle in `dist/`, or `npm run typecheck` to check the project's TypeScript files and declarations.

## Write a component

Save this example as `src/click-counter.lit`.

```html
<template>
  <button type="button" @click="{{ increment }}">
    Clicks: {{ count }}
  </button>
</template>

<script>
import { LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";

@customElement("click-counter")
export class ClickCounter extends LitElement {
  @state() count = 0;

  increment() {
    this.count++;
  }
}
</script>

<style>
  :host {
    display: inline-block;
  }
</style>
```

Import `"./click-counter.lit"` from `src/my-element.lit`'s script block, then add `<click-counter></click-counter>` to its template. If you import a `.lit` file's exports from TypeScript, add a matching `.lit.d.ts` declaration. See [`my-element.lit.d.ts`](src/my-element.lit.d.ts).

## Supported syntax

- Each file needs one top-level `<template>` and one top-level `<script>`, plus an optional `<style>`. The script must declare one class that extends `LitElement` imported from `lit`. The plugin generates `render()` from the template and `static styles` when a style block is present.
- Use `{{ name }}` or `{{ user.name }}` for text and attribute values. Lit bindings use `.property="{{ value }}"`, `?disabled="{{ busy }}"`, and `@click="{{ handler }}"`. Interpolations accept property paths. Put computed values in getters.
- Use `v-if="visible"` to render conditionally. It also accepts negation, such as `v-if="!busy"`, and the literals `true` and `false`.
- Use `v-for="item in items"` or `v-for="(item, index) of items"` to repeat an element. The item and optional index are available inside the loop.
- Put a directive on a nested `<template>` to group children without rendering a wrapper. If both directives appear on the same element, `v-if` runs before `v-for`. Put `v-if` on a child inside the loop to check each item.
