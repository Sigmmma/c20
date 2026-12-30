---
title: Data tables
about: guide
keywords:
  - contribute
  - yaml
---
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

# Options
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
