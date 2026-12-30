---
title: Page features
about: guide
keywords:
  - contribute
  - markdown
  - images
  - videos
  - tables
---
Our version of Markdown has a number of extra features for things like images, diagrams, and code. This page shows how to use each of them. If you haven't written a page before, start with [writing a page](~contributing/writing-pages).

# Alert boxes
An alert box is a highlighted container which draws attention to some content, usually text. It can be added with the following syntax:

```md
{% alert %}
Markdown content within
{% /alert %}

or:

{% alert type="danger" %}
Markdown content within
{% /alert %}
```

The possible alert types are `info` (default), `danger`, and `success`. Rendered, an alert looks like:

{% alert %}
Don't overuse alerts. If something's important, consider prioritizing that information earlier in an article or making something bold.
{% /alert %}

# Images and videos
Images (.jpg, .png, and .webp) and videos (.mp4) can be placed in a page folder and used from its `readme.md`. We prefer .jpg with about 80-90% quality, but .png can be used if lossless images are needed. Any standard markdown image will be rendered as a clickable figure:

```md
![343 Guilty Spark floating in The Library](343.webp "We must continue. This way please.")
```

![343 Guilty Spark floating in The Library](/343.webp "We must continue. This way please.")

The _alt text_ is provided between the `[]` and aids the reader in the case that images _don't_ load or is using assistive technologies. You can omit it when failure to see the image does not detract from the reader's ability to understand the article, such as when the information is repeated in the image caption or a paragraph. Alt text must be plain text (not Markdown)

The image _caption_ is provided after the filename and must be enclosed in quotes. If the caption itself contains a quote character you can escape it using `\"`. The caption should supplement or add context to the image but can be omitted. Technically, in standard Markdown this sets the `title` attribute but for C20 we use it for figure captions because information should not be hidden behind a hover title.

If the filename ends with `.mp4`, e.g. `![](video.mp4)`, the figure will appear as a **video player** instead.

For more control, you can use the `figure` extension:

```md
{% figure src="img.jpg" alt="Alt text" inline=true %}
Caption with:

* Multiple lines...
* and *formatting*
{% /figure %}
```

If an image or video looks out of place in one of the site's themes, like a screenshot of a c20 page, you can provide a second version with `srcLight`. It replaces `src` when the reader is using the light theme:

```md
{% figure src="screenshot.webp" srcLight="screenshot-light.webp" inline=true %}
Try changing the theme!
{% /figure %}
```

# Diagrams
If a page folder contains a file with `.dot` extension it will be rendered into a diagram SVG image using [Graphviz](https://graphviz.org/). You must use the `.svg` extension from within Markdown, like: `![](diagram.svg)`.

# Hotkeys
Write hotkeys like {% key "Alt+N" /%} with:

```md
Press {% key "Alt+N" /%} to open the normals menu in Blender.
```

# HaloScript and code
Short inline code excerpts, data values, math, or `tool commands` can be stylized using single backticks:

```md
Avoid dying by using the `cheat_deathless_player 1` console command.
```

Use [code blocks/fences][fences] for larger excerpts.

````md
A code block containing python

```python
scenario_tag = scnr_def.build(filepath=scenario_path)
```

A code block containing HaloScript:

```hsc
; comment
(script static "unit" player0
  (unit (list_get (players) 0))
)
```
````

The above would be rendered as:

```hsc
; comment
(script static "unit" player0
  (unit (list_get (players) 0))
)
```

C20 supports syntax highlighting for a variety of common languages encountered in Halo modding, including special support for:

* `hsc` for HaloScript as it would be written for scenarios
* `inittxt` for Halo console commands embedded in an `init.txt`
* `console`, `consoleh1a`, `consoleh2a`, `consoleh3` for Halo console commands entered into the in-game console
* `vrml` for highlighting VRML 1.0 as used in Tool's WRL files

If you want to have support for [new highlighting languages](https://highlightjs.org/), please contact a maintainer.

# Basic tables
We have multiple ways of writing tables depending on their size. Small tables can use standard [Markdown tables][tables] syntax:

```md
| Symbol | Usage
|--------|---------------------------------
| `%`    | **Two-sided property**. Etc...
| `#`    | **Transparent property**. Etc...
| `!`    | **Render-only property**. Etc...
```

Medium sized tables or those that require multiple lines per cell can use [Markdoc's table extension](https://markdoc.dev/docs/tags#table):

```md
{% table %}
* Heading 1
* Heading 2

---

* Row 1 Cell 1
* Row 1 Cell 2

---

* Row 2 Cell 1
*
  Row 2 cell 2 line 1

  Row 2 cell 2 line 2
{% /table %}
```

For large tables, or ones which need to stay in sync with other data, use a [data table](~contributing/structured-data#data-tables) instead.

# Misc. features
These features are only used for a few specific cases:

* Create a block of color with a hex code using `{% color "#FF56B9" /%}`. [Used here](~hard-coded-data#multiplayer-armor-colors).
* The [scale page](~scale) uses `{% unitConverter /%}`.
* You can comment out some markdown by surrounding it with `{% comment %}..{% /comment %}`.
* A list of child pages can be created with `{% childList /%}`, or `{% childCards /%}` to show each page's `icon` and `summary` from its metadata.
* The [homepage](/) lists guides with `{% guideList type="featured" /%}` and `{% guideList type="newest" limit=5 /%}`, and games with `{% gameCards games=["h1"] /%}`. Games with a `banner` image in their page's metadata get a large card, and the rest get a small one with their `cover` image.

[fences]: https://www.markdownguide.org/extended-syntax#syntax-highlighting
[tables]: https://www.markdownguide.org/extended-syntax#tables
