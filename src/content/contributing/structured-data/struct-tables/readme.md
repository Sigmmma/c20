---
title: Struct tables
about: guide
keywords:
  - contribute
  - yaml
  - tag structure
---
A **struct table** is a type of data-driven table intended for documenting data structures like savegame files and tags and supports byte offset counting, nested data structures, and field comments.

```md
{% structTable
  entryModule="h1/files/savegame.bin"
  entryType="Savegame"
  showOffsets=true
  id="savegame"
/%}
```

# Options
* `entryModule`: The structs module which contains the type you want to display. The above example would resolve to the module `src/data/structs/h1/files/savegame.bin.yml`.
* `entryType`: The root type from the entry module to display.
* `id`: A prefix to use for HTML ID attributes given to all rows in the table for easy sharing.
* `noEmbed`: An array of type names which should be skipped rather than embedded in the resulting table.
* `showOffsets`: If `true`, adds a column showing the byte offsets of fields.
* `noRootExtend`: If `true`, does include fields from any parent types that the entry type extends.
* `skipPadding`: If `true`, any padding (empty) fields are hidden.
* `simpleTypes`: If `true`, simplifies complex type names.

For **tag struct tables** you can use the shorthand `{% tagStruct "h1/sky" /%}` which configures all the options for you based on information in `src/data/tags/<game>.yml`.

See [struct definitions](#struct-definitions) for help creating new ones.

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
