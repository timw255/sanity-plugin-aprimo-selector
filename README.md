# Aprimo for Sanity

A [Sanity Studio](https://www.sanity.io/) plugin that lets editors pick
[Aprimo DAM](https://www.aprimo.com/) content from inside a document.

Built on [`aprimo-js`](https://github.com/timw255/aprimo-js).

> Community project. Not affiliated with or supported by Aprimo or Sanity.

---

## What it does

Adds a **Select from Aprimo** button to a field. It opens the Aprimo Content
Selector, the editor picks an asset and the rendition to publish, and the
plugin stores that rendition's public CDN URL.

Selections render as cards with a thumbnail — or a type icon for files a
browser cannot draw, such as PDFs and video — each badged **Aprimo**, because a
card that looks native would otherwise imply the file sits in the Sanity asset
library.

Editors authenticate through their own Aprimo session in the Content Selector,
so each person sees only what their Aprimo account permits.

---

## Always a reference, never a copy

The file stays in Aprimo. Sanity stores a link to it, so the DAM remains the
system of record for the bytes a front end serves.

This is the one thing the plugin does that Sanity's own image and file inputs
cannot: those upload into Sanity's asset store, which copies the binary and
ends the link to the DAM. It is also why the plugin does **not** register
itself as a Sanity asset source.

| Field                    | Stores                                      |
| ------------------------ | ------------------------------------------- |
| `aprimoAsset`            | Title, Aprimo ID, rendition ID, and the URL |
| `array` of `aprimoAsset` | One such object per selection               |
| `string`                 | The public CDN URL                          |
| `array` of `string`      | One URL per selection                       |

> A public link is readable by anyone who has the URL — that is what lets a
> front end fetch it. Referencing therefore puts an unauthenticated URL into
> document content. Sanity's own asset URLs are equally public.

### What an `aprimoAsset` holds

```json
{
  "_type": "aprimoAsset",
  "aprimoId": "…",
  "title": "Product hero",
  "renditionId": "…",
  "publicUri": "https://…",
  "selectedAt": "2026-01-01T00:00:00.000Z"
}
```

Only `publicUri` is needed to render the asset. `title` is captured when the
asset is selected. `aprimoId` and `renditionId` identify what was picked.

Values that do not match this shape are shown as a warning rather than a card,
and are never rewritten — so content this plugin did not author is not silently
discarded.

---

## Requirements

|               |                                      |
| ------------- | ------------------------------------ |
| Sanity Studio | v6 (6.27 or newer) or v7             |
| Node          | 22.12 or newer                       |
| Aprimo        | A tenant with public links published |

Studio v6 and v7 pull `@sanity/ui` v4 and React 19, both of which this plugin
builds against. It is not tested on older Studio majors.

---

## Setup

### 1. Publish public links in Aprimo

The selector lists only records whose latest master file version has an active
**Public Link**, since that URL is what gets stored. A `CreatePublicUris` rule
can publish these automatically for whichever content editors should reach.

### 2. Install

```bash
npm install sanity-plugin-aprimo-selector
```

### 3. Register the plugin

```ts
// sanity.config.ts
import { defineConfig } from "sanity";
import { aprimoPlugin } from "sanity-plugin-aprimo-selector";

export default defineConfig({
  // …
  plugins: [
    aprimoPlugin({
      // Tenant subdomain only, lower case: "contoso" for
      // contoso.dam.aprimo.com.
      environment: "contoso",
    }),
  ],
});
```

### 4. Use it in a schema

The object type is registered for you, so a field can just name it:

```ts
import { defineArrayMember, defineField, defineType } from "sanity";

defineType({
  name: "campaign",
  type: "document",
  fields: [
    // A single Aprimo reference.
    defineField({ name: "hero", type: "aprimoAsset" }),

    // A list of them, reorderable like any Sanity array.
    defineField({
      name: "gallery",
      type: "array",
      of: [defineArrayMember({ type: "aprimoAsset" })],
    }),

    // Just the URL. A plain string looks like every other string in the
    // Studio, so it has to opt in.
    defineField({
      name: "logoUrl",
      type: "string",
      options: { aprimo: true },
    }),

    // A list of URLs.
    defineField({
      name: "downloads",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { aprimo: true },
    }),
  ],
});
```

`options.aprimo` is typed: importing the plugin merges it into Sanity's own
schema types, so there is nothing to augment yourself.

---

## Configuration

Everything is optional except `environment`.

| Setting                    | Effect                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `environment`              | Tenant subdomain only, lower case — `contoso` for `contoso.dam.aprimo.com`                  |
| `limitingSearchExpression` | An Aprimo search expression narrowing what the selector shows, e.g. `ContentType = 'Image'` |
| `facets`                   | Facet names for the selector's filter rail, as a list or a comma-separated string           |
| `selectorTitle`            | Title shown at the top of the selector window                                               |
| `selectorAcceptLabel`      | Label on the selector's confirm button                                                      |

### Per-field limits

The scope settings also exist per field, in `options.aprimo`. Use them to point
different fields at different slices of the DAM — a logo field and a
photography field on the same document type, say.

```ts
defineField({
  name: "logo",
  type: "aprimoAsset",
  options: {
    aprimo: {
      limitingSearchExpression: "Title CONTAINS 'logo'",
      facets: ["Brand"],
    },
  },
});
```

Field-level settings **narrow** the plugin-wide ones rather than replacing
them:

```
plugin:     ContentType = 'Image'
field:      Title CONTAINS 'logo'
effective:  (ContentType = 'Image') AND (Title CONTAINS 'logo')
```

A field cannot widen past what the plugin allows. Each side is parenthesised,
and an expression whose own parentheses are unbalanced is rejected rather than
combined — otherwise a stray `)` could close the wrapper early and leave the
restrictions on one side of an `OR`. Parentheses inside quoted literals are
text, so `Title = 'Q1 (draft)'` stays valid. The field reports anything it
rejected.

Facets are the exception: they control which filters appear rather than what
can be reached, so a field's list replaces the plugin's.

The public-link requirement is always applied on top of both.

### An array field's settings reach its items

Opening an item from a list and using **Replace** browses the same slice of the
DAM the list's own button does, even though the option is declared on the array
rather than on the item type.

---

## Reading the value in a front end

```groq
*[_type == "campaign"][0]{
  "hero": hero.publicUri,
  "gallery": gallery[].publicUri
}
```

The plugin exports the same presentation helpers its cards use, in case a front
end needs the same two answers — what to call a file, and whether a browser
will draw it:

```ts
import {
  assetKindFor,
  fileNameFromUrl,
  isDisplayableImage,
  thumbnailSrc,
} from "sanity-plugin-aprimo-selector";
```

`thumbnailSrc(url, size)` asks the Aprimo CDN to resize, so a preview does not
pull the full-size original.

---

## Development

```bash
npm install
cp .env.example .env    # fill in a Sanity project and your Aprimo tenant
npm run dev             # a Studio at localhost:3333, running ./src directly
```

The development Studio's schema (`dev/schema.ts`) has one document type
exercising all four field shapes, plus a plain text field to confirm the plugin
leaves the rest of the Studio alone.

```bash
npm test          # unit tests
npm run lint
npm run typecheck
npm run build     # -> dist/
```

Pop-ups have to be allowed for `localhost:3333`; the Content Selector opens in
a window, and a blocked one is reported in the field rather than hanging.

---

## Licence

MIT
