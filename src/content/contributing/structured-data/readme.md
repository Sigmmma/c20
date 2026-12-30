---
title: Structured data
about: guide
keywords:
  - contribute
  - yaml
childOrder:
  - data-tables
  - struct-tables
---
Some wiki content is better described as **structured data** in [YAML][], such as descriptions of Halo's tag data layouts, lists of script functions, and workflows between tools and file formats. These files can be found under `src/data` and are used by various wiki features:

* `hsc`: contains definitions for script functions and globals by game
* `structs`: contains type definitions for data structure tables
* `tags`: lists tags and their purpose for each game
* `workflows`: describes modding tools and resources and how they interact

There are a few ways to show this data in a page:

* [Data tables](~contributing/structured-data/data-tables) turn any YAML file into a table, like a list of tags.
* [Struct tables](~contributing/structured-data/struct-tables) document the layout of tags and other binary files.
* [Related HaloScript](#related-haloscript) lists script functions and globals for a topic.

# Related HaloScript
You can easily add a [table of related script functions and globals](~h1/tags/scenario_structure_bsp/lightmaps#related-haloscript) like this:

```md
{% relatedHsc game="h1" tagFilter="lightmaps" /%}
```

This takes data from `src/data/hsc/<game>/*.yml` and filters by each row's `tags` list if `tagFilter` is present. You can optionally provide `only="globals"` or `only="functions"` to limit the selection.

[yaml]: https://en.wikipedia.org/wiki/YAML
