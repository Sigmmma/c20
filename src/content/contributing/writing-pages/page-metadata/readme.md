---
title: Page metadata
about: guide
keywords:
  - contribute
  - yaml
  - metabox
  - redirects
  - thanks
---
At the top of every `readme.md` page file is a metadata section enclosed by two `---`, for example:

```md
---
title: Blender
about: 'tool:Blender'
img: blender.jpg
caption: 'Blender being used to model a [BSP](~h1/tags/scenario_structure_bsp)'
---
**Blender** is a free and open-source 3D modeling, animating, and rendering toolset...
```

This metadata section is in YAML format and needs a `title` at bare minimum. These are all of the available metadata parameters:

```yml
# If the title contains a ": ", put it within quotes, e.g. "Halo: CE".
# Please use sentence case ("My biped tutorial", NOT "My Biped Tutorial").
title: My biped tutorial

# Identifies this page as being about a particular type of *thing*. This can
# take a few forms with different effects:
#
# tag:<game>/<tag_name>
# Visually styles the metabox and adds tag dependency and workflow info if
# documented in src/data YAML files. Example: tag:h1/scenario
#
# tool:<tool_name>
# Styles the metabox and adds any workflow info from src/data/workflows.
# Example: tool:Chimera
#
# resource:<resource_name>
# Styles the metabox and adds any workflow info from src/data/workflows.
# Example: resource:JMS
about: tag:h1/scenario

# All page content is automatically searchable, but you may want to add
# additional "boosted" keyword search terms. These help your page show up
# higher in search results.
keywords:
  - skeleton
  - character

# This image will be shown in the page's info box (aka "metabox") and in
# previews when pasting the page into Discord or social media. The image file
# should be in the same folder as the readme.md file and should represents
# the page's topic as a whole.
img: blind-wolf.jpg

# The caption adds text to the metabox below the image. It should add context
# to the image or describe anything notable about it. If an image is provided
# then you should also add a caption.
caption: A screenshot of the biped we'll create.

# Adds a section for arbitrary text to the metabox below the caption, such as
# for download or source code links.
info: |
  You can write **markdown** with:
  * Multiple
  * Lines

# Marking a page as a "stub" adds an alert to its header that it's a work in
# progress and also prevents the page from being index by search engines like
# Google. This does not prevent the page from being searchable in c20.
# Once a page has reached a useful state, remove this flag.
stub: true

# Please credit anyone who helped create this page or was a source for its
# information. Thanked individuals are listed at the bottom of a page.
# Use quotes if the person's name contains spaces.
thanks:
  PersonName: Explaining how actors work
  "Person Name": Writing this guide

# The date a guide was first published. New guides are listed on the homepage by
# this date, so there's no need to change it when you update a guide.
published: 2026-11-09

# Adds a guide to the homepage's list of featured guides. Use this sparingly.
featured: true

# If provided, child pages of this one will be ordered as follows in the
# navigation tree. Otherwise child pages are ordered alphabetically by their
# slug (last part of their URL). Manually-ordered pages always appear first.
childOrder:
  - general
  - h1
  - h2

# An optional list of page IDs that should be redirected to this page instead.
# Use this when content is moved between pages or pages are moved to new URLs.
# We're limited to 50 total redirects across the site, so use sparingly.
redirects:
  - /h1/old/page
  - /h1/another/old/page
```
