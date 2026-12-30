---
title: Structured data
about: guide
keywords:
  - contribute
  - yaml
  - data tables
  - struct tables
  - tag structure
---
Some wiki content is better described as **structured data** in [YAML][], such as descriptions of Halo's tag data layouts, lists of script functions, and workflows between tools and file formats. These files can be found under `src/data` and are used by various wiki features:

* `hsc`: contains definitions for script functions and globals by game
* `structs`: contains type definitions for data structure tables
* `tags`: lists tags and their purpose for each game
* `workflows`: describes modding tools and resources and how they interact

There are a few ways to show this data in a page:

* [Data tables](#data-tables) turn any YAML file into a table, like a list of tags.
* [Struct tables](#struct-tables) document the layout of tags and other binary files.
* [Related HaloScript](#related-haloscript) lists script functions and globals for a topic.

# Data tables
**Data tables** are generated from YAML files, which suits tables that are large or data-driven. All data under `src/data` is exposed to this feature, as well as any data in `.yml` files adjacent to your `readme.md`. Data tables allow you to iterate over any object or array within structured data and extract arbitrary columns from keys within, formatting them in a few common ways.

The [H1 tags list](~h1/tags#list-of-tag-groups) reads `src/data/tags/h1.yml` and looks like this:

```md
{% dataTable
  dataPath="tags/h1"
  id="tags"
  rowSortKey="key"
  linkSlugKey="key"
  rowFilterKey="value"
  rowFilterExpr="NOT unused"
  columns=[
    {name: "Tag name", key: "key", format: "pageLinkRaw"},
    {name: "Group ID", key: "value/id", format: "code"},
    {name: "Parent", key: "value/parentName", format: "pageLinkRaw"},
    {name: "Purpose", key: "value/description/en"},
  ]
/%}
```

Supported options:

* `dataPath`: String or array of strings denoting the path under `src/data` where rows come from. For example, `tags/h1` will load `src/data/tags/h1.yml`. You can extend the data path with additional keys to select from nested objects within a YAML file. If the selected data is an object, its entries will become rows as `{key, value, dataPathIndex}`. If multiple data paths are provided the data from each will be merged into a single row array. The index of the data path will be included in each row as `dataPathIndex`, which can be useful in combination with `indexedValue` columns.
* `id`: Determines the prefix for HTML ID attributes given to each row. Choose something unique.
* `rowSortKey`: A slash-separated path into each row which selects a value to sort rows by.
* `rowSortReverse`: If `true`, reverses the sort order.
* `rowFilterKey`: A slash-separated path into each row which selects values to filter by. If the path is to an object, truthy keys will be selected. If an array, truthy values will be selected as strings. Otherwise the value is stringified.
* `rowFilterExpr`: The seleted row filter values will be filtered by this logical expression. See [voll](https://github.com/kikobeats/voll).
* `linkCol`: If `true`, adds a column with linkable anchors for easy sharing. If this is a numeric index then then cells of the indexed column will become the clickable links.
* `linkSlugKey`: A slash-separated path into each row which selects a value to append to `id` for anchor links. Defaults to the value of `linkCol` if numeric.
* `noClear`: If `true`, allows the table to fit beside figures or the metabox without having to clear floating elements. Not suitable for long or wide tables.
* `wrapPre`: If `true`, forces cells with code content to wrap rather than stretch the table.
* `columns`: An array of objects describing each column:
  * `name`: Name shown in table header.
  * `key`: A slash-separated path into each row which selects the column's value.
  * `format`: How the cell value should be rendered. Can be `text` (the default), `indexedValue` (see below), `code`, `codeblock-<lang>`, `anchor` (smart link using destination page title), or `pageLinkRaw` (smart link using the raw value as the title).
  * `values`: An array or object of plaintext strings used with the `indexedValue` format. The value at `key` will be used to index into this array/object to provide the actual cell value.
  * `style`: CSS style to inject into the header cell.

# Struct tables
A **struct table** is a type of data-driven table intended for documenting data structures like savegame files and tags and supports byte offset counting, nested data structures, and field comments.

```md
{% structTable
  entryModule="h1/files/savegame.bin"
  entryType="Savegame"
  showOffsets=true
  id="savegame"
/%}
```

Available options:

* `entryModule`: The structs module which contains the type you want to display. The above example would resolve to the module `src/data/structs/h1/files/savegame.bin.yml`.
* `entryType`: The root type from the entry module to display.
* `id`: A prefix to use for HTML ID attributes given to all rows in the table for easy sharing.
* `noEmbed`: An array of type names which should be skipped rather than embedded in the resulting table.
* `showOffsets`: If `true`, adds a column showing the byte offsets of fields.
* `noRootExtend`: If `true`, does not include fields from any parent types that the entry type extends.
* `skipPadding`: If `true`, any padding (empty) fields are hidden.
* `simpleTypes`: If `true`, simplifies complex type names.

For **tag struct tables** you can use the shorthand `{% tagStruct "h1/sky" /%}` which configures all the options for you based on information in `src/data/tags/<game>.yml`.

See [struct definitions](#struct-definitions) for help creating new ones.

# Related HaloScript
You can easily add a [table of related script functions and globals](~h1/tags/scenario_structure_bsp/lightmaps#related-haloscript) like this:

```md
{% relatedHsc game="h1" tagFilter="lightmaps" /%}
```

This takes data from `src/data/hsc/<game>/*.yml` and filters by each row's `tags` list if `tagFilter` is present. You can optionally provide `only="globals"` or `only="functions"` to limit the selection.

# Struct definitions
Struct definitions used by `structTable` live under module files in `src/data/structs`. These YAML files have the following structure:

```yml
# If types in this module rely on types in another, they must be imported
imports:
  <module>:
    - <Type>
# A map of all types by name to their definition
typeDefs:
  # example bitfield
  ShaderEnvironmentFlags:
    class: bitfield
    size: 2 # size in bytes
    comments:
      en: A markdown description of this type.
    bits:
      - name: alpha_tested
      - name: decal
      - name: two_sided
      - name: bump_map_is_specular_mask
  # example enum
  DifficultyOpts:
    class: enum
    size: 1
    comments:
      en: A markdown description of this type.
    options:
      - name: easy
        value: 0x00 # optional, defaults to index in option list
      - name: normal
      - name: hard
      - name: legendary
        comments:
          en: Also called impossible.
  # example struct
  Savegame:
    class: struct
    endianness: little # optional
    assertSize: 0x2000 # checks that all field sizes add up to this
    comments:
      en: A markdown description of this type.
    fields:
      # an intrinsic resizable padding type
      - type: pad
        size: 0x1E2
      - name: last difficulty
        type: DifficultyOpts
      - type: pad
        size: 5
      - name: last played scenario
        type: char
        count: 32 # indicates char[32]
        comments:
          en: >
            An ASCII-encoded [scenario][] tag path, null-terminated and 32
            characters max. An example value is `levels\b30\b30` for The Silent
            Cartographer.
```

Intrinsic types do not need to be defined:

* Fixed size types: byte, bool, char, uint8, int8, uint16, int16, int32, uint32, int64, uint64, float, double.
* Pointer types (require type argument): ptr32, ptr64.
* Variable-size types (require size argument): pad, UTF-8, UTF-16.

[yaml]: https://en.wikipedia.org/wiki/YAML
