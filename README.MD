<p align="center">
  <img src="./assets/logo.svg" alt="locter" width="130" />
</p>

<h1 align="center">locter</h1>

<p align="center">
  <b>Locate, read &amp; write files — one API.</b><br>
  Glob-based file discovery plus a pluggable format layer for JSON, YAML,
  <code>.conf</code> and TS/ESM/CJS modules — every operation sync <i>and</i> async.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/locter"><img src="https://badge.fury.io/js/locter.svg" alt="npm version" /></a>
  <a href="https://github.com/tada5hi/locter/actions/workflows/main.yml"><img src="https://github.com/tada5hi/locter/actions/workflows/main.yml/badge.svg" alt="CI" /></a>
  <a href="https://codecov.io/gh/Tada5hi/locter"><img src="https://codecov.io/gh/Tada5hi/locter/branch/master/graph/badge.svg?token=4KNSG8L13V" alt="codecov" /></a>
  <a href="https://snyk.io/test/github/Tada5hi/locter?targetFile=package.json"><img src="https://snyk.io/test/github/Tada5hi/locter/badge.svg?targetFile=package.json" alt="Known Vulnerabilities" /></a>
  <a href="https://conventionalcommits.org"><img src="https://img.shields.io/badge/Conventional%20Commits-1.0.0-%23FE5196?logo=conventionalcommits&logoColor=white" alt="Conventional Commits" /></a>
</p>

<p align="center">
  <a href="#installation"><b>Installation</b></a>
  ·
  <a href="#usage">Usage</a>
  ·
  <a href="#formats">Formats</a>
  ·
  <a href="#errors">Errors</a>
  ·
  <a href="#migration">Migration</a>
</p>

---

## Features

- 🔍 **Locate** — `locate`, `locateMany`, `locateUp`: fast-glob discovery returning structured `LocatorInfo` records.
- 📖 **Read** — one `read()` for JSON, YAML, `.conf`, and JS/TS modules in any runtime (powered by `jiti`); `readAsModule()` for the uniform module-record shape.
- ✍️ **Write** — `write()` values back without pulling serializers into your app: comment-preserving YAML, indent-preserving JSON, rc9-style `.conf`.
- 🧭 **Resolve**: `resolveModule()` turns a module specifier into an absolute file path, honoring package `exports` with custom export conditions.
- 🔁 **Sync twins** — every operation ships as `fn` / `fnSync`, derived from one shared implementation.
- 🧩 **Extensible** — register custom formats with independent reader/writer slots; override built-ins per extension.
- 🚨 **Typed errors** — `NotFoundError`, `LoadError`, `WriteError`, … each carrying `path` and `cause`.

**Table of Contents**

- [Installation](#installation)
- [Usage](#usage)
  - [Locator](#locator)
  - [Resolver](#resolver)
  - [Reader](#reader)
  - [Writer](#writer)
  - [Formats](#formats)
  - [Errors](#errors)
  - [Runtime environments](#runtime-environments)
- [Migration](#migration)
  - [Migrating from 3.x](#migrating-from-3x)
  - [Migrating from 2.x](#migrating-from-2x)
- [License](#license)

## Installation

```bash
npm install locter --save
```

## Usage

The following examples are based on some shared assumptions:
- A folder named `files` exists in the root directory.
- The folder `files` contains the following files:
  - example.js
  - example.json
  - example.ts
  - example-long.ts


### Locator

**Multiple**

Locating multiple files will return information about all files matching the pattern.

```typescript
import { locateMany } from 'locter';

(async () => {
    let files = await locateMany(
        'files/example.{js,.ts}'
    );

    console.log(files);
    /*
    [
        { directory: '/cwd/files', name: 'example', extension: '.js', path: '/cwd/files/example.js' },
        { directory: '/cwd/files', name: 'example', extension: '.ts', path: '/cwd/files/example.ts' }
    ]
     */

    files = await locateMany(
        'files/*.{js,ts}'
    );

    console.log(files);
    /*
    [
        { directory: '/cwd/files', name: 'example-long', extension: '.ts', path: '/cwd/files/example-long.ts' },
        { directory: '/cwd/files', name: 'example', extension: '.js', path: '/cwd/files/example.js' },
        { directory: '/cwd/files', name: 'example', extension: '.ts', path: '/cwd/files/example.ts' }
    ]
     */
})
```

A synchronous variant is also available: `locateManySync`

The order is stable: patterns in the given order, for each pattern the
working directories in the given order, and within those the matches with
fewer path segments first, then sorted by path (by code unit, independent of
the locale).

**Single**

Locating a single file will return information about the first file matching the pattern, i.e. the first item `locateMany` returns.

```typescript
import { locate } from 'locter';

(async () => {
    let file = await locate(
        'files/example.{js,.ts}'
    );

    console.log(file);
    /*
    { directory: '/cwd/files', name: 'example', extension: '.js', path: '/cwd/files/example.js' }
     */
})
```

A synchronous variant is also available: `locateSync`

**Walking up**

`locateUp` walks from a starting directory toward the filesystem root and returns the first match (useful for discovering config files at the repo root from any sub-directory):

```typescript
import { locateUp } from 'locter';

(async () => {
    const info = await locateUp('trapi.config.{ts,mts,cts,mjs,cjs,js,json}', {
        cwd: process.cwd(),
    });

    console.log(info);
    /*
    { directory: '/repo', name: 'trapi.config', extension: '.ts', path: '/repo/trapi.config.ts' }
    or `undefined` if nothing matched
     */
})
```

Pass `stopAt: '/repo'` to cap the walk at a known ceiling — inclusive, so the ceiling directory itself is still searched.

A synchronous variant `locateUpSync` is also available.

**Options**

`locate` / `locateMany` (and their sync variants) accept an options object:

| Option            | Type                    | Default         | Notes                                                  |
|-------------------|-------------------------|-----------------|--------------------------------------------------------|
| `cwd`             | `string \| string[]`    | `process.cwd()` | Working directory (or directories) the pattern is resolved against |
| `ignore`          | `string \| string[]`    | `[]`            | Patterns to exclude                                    |
| `onlyFiles`       | `boolean`               | `true`          | Match files only                                       |
| `onlyDirectories` | `boolean`               | `false`         | Match directories only                                 |
| `dot`             | `boolean`               | `false`         | Match dotfiles (e.g. `.env`, `.npmrc`) for wildcard patterns |

If both flags are set, `onlyDirectories: true` takes precedence over `onlyFiles`; when neither restricts the match (`onlyFiles: false`), files **and** directories are returned.

`locateUp` / `locateUpSync` take the same options except `cwd` must be a single `string`, and additionally accept `stopAt?: string` (inclusive ceiling for the walk).

**File-name helpers**

Two small helpers for working with the extensions locter routes on:

```typescript
import { getFileNameExtension, removeFileNameExtension } from 'locter';

getFileNameExtension('seed.ts');                    // '.ts'
getFileNameExtension('seed.ts', ['.js', '.mjs']);   // undefined (not allowed)

removeFileNameExtension('seed.ts');                 // 'seed'
removeFileNameExtension('seed.ts', ['.js']);        // 'seed.ts' (not matched)
```

### Resolver

`resolveModule` / `resolveModuleSync` resolve a module specifier (bare,
subpath, or relative) to an **absolute file path** (not a `file:` URL),
following package `exports` with the export conditions you choose at runtime.
Unlike `import.meta.resolve`, custom conditions do not need a `--conditions`
flag at process start.

```typescript
import { resolveModule, resolveModuleSync, NotFoundError } from 'locter';

// resolve from a directory (default: process.cwd())
await resolveModule('yaml', { cwd: '/path/to/app' });
// '/path/to/app/node_modules/yaml/dist/index.js'

// custom export conditions are added to the defaults ['node', 'import']
resolveModuleSync('my-lib/sub', {
    cwd: '/path/to/app',
    conditions: ['development'],
});

// resolve relative to a specific file (path or file: URL)
await resolveModule('./helper.ts', { parentURL: import.meta.url });

try {
    await resolveModule('not-installed');
} catch (e) {
    if (e instanceof NotFoundError) {
        // the specifier does not resolve; the original error is on e.cause
    }
}
```

**Options**

| Option       | Type              | Default         | Notes                                                              |
|--------------|-------------------|-----------------|--------------------------------------------------------------------|
| `cwd`        | `string`          | `process.cwd()` | Directory to resolve from                                          |
| `parentURL`  | `string \| URL`   | -               | Resolve relative to this file (path or `file:` URL); wins over `cwd` |
| `conditions` | `string[]`        | `[]`            | Export conditions, added to `['node', 'import']` (deduplicated)    |
| `defaultConditions` | `boolean`  | `true`          | `false`: only `conditions` (plus `default`) can match, without `['node', 'import']` |
| `extensions` | `string[]`        | -               | Opt-in: extensions to try for extensionless specifiers (e.g. `['.ts', '.js']`) |
| `suffixes`   | `string[]`        | -               | Opt-in: path suffixes to try (e.g. `['', '/index']` for directory index files) |

Resolution follows Node's ESM rules (powered by
[`exsolve`](https://github.com/unjs/exsolve)): only the given conditions
plus `node` and `import` can match, with no fallback to `require` entries,
so a package that only exports a `require` entry does not resolve unless
you pass `conditions: ['require']` to ask for CommonJS entries. As in
Node, the key order of the package's `exports` map decides which entry
matches, not the order of `conditions`. Because `import` is always among
the defaults, an `import` entry listed before a `require` entry wins even
with `conditions: ['require']`. To resolve the way `require()` does, turn
the defaults off:

```typescript
resolveModuleSync('my-lib/config', {
    conditions: ['node', 'require'],
    defaultConditions: false,
});
```

Extensionless (`./file`) and directory (`./dir`) specifiers only resolve
when you opt in:

```typescript
resolveModuleSync('./dir', {
    extensions: ['.ts', '.js'],
    suffixes: ['', '/index'],
}); // '/path/to/dir/index.ts'
```

Results are always real paths: like Node's default resolution, the
resolver follows symlinks (e.g. workspace links), so a package linked into
`node_modules` resolves to the file at its real location.

Errors: a specifier that does not resolve throws `NotFoundError`, whatever
the reason (not installed, a subpath the package does not export, or no
entry matching the conditions). Builtin modules (`node:fs`) have no file
path and throw `LocterError`.

### Reader

Two verbs, two shapes:

- **`read`** — *raw*: the plain parsed value for data formats (JSON/YAML/Conf
  and custom readers) — mutable and round-trip-symmetric with `write`. For
  modules it returns the normalized module record: a module *is* a record,
  and the normalization only irons out the CJS/ESM interop divergence so
  `read` and `readSync` agree on one shape.
- **`readAsModule`** — everything as a *module record*: the uniform, frozen
  record shape regardless of format — for export inspection, interop, and
  uniform handling of mixed-extension config.

Either a string or the output of the locate/locateSync method can be passed
as argument; both verbs have `*Sync` twins.

```typescript
import { locate, read, readSync } from 'locter';

(async () => {
    const config = await read('config.yml');
    // → the plain parsed value: { port: 3000, ... } — mutable,
    //   round-trip-symmetric with write()

    const settings = await read('trapi.config.ts');
    // → the module as a normalized record; unwrap explicitly:
    //   settings.default

    const file = await locate('files/example.{js,.ts}');
    const content = readSync(file);   // sync twin
})
```

Bare module specifiers (no file extension) are routed to the module reader, so
`read('yaml')` behaves like `import('yaml')` — note that reading a module
**executes** it.

**Per-call format override**

Every read/write verb accepts an options object with a `format` key — a
registered format id (a built-in: `module`, `conf`, `json`, `yaml`, `text` —
or the id of a rule registered via `registerFormat`) used *instead* of
extension dispatch. The most useful consequence: module files become readable
**without being executed**:

```typescript
import { read } from 'locter';

(async () => {
    // the source of a module file — no evaluation, no side effects
    const source = await read('vite.config.ts', { format: 'text' });

    // extensionless files become readable, too
    const license = await read('LICENSE', { format: 'text' });
})
```

Unknown format ids throw `LocterError`.

**Module records — `readAsModule`**

Every `readAsModule` / `readAsModuleSync` result is a **module record** — a
frozen, null-prototype object shaped like an ES module namespace: `default`
always holds the loaded value, and when that value is an object, its
top-level keys are re-exposed as named exports. For modules, `read` and
`readAsModule` agree; for data formats, `read` returns what
`readAsModule(...).default` holds.

```typescript
import { readAsModule } from 'locter';

(async () => {
    const pkg = await readAsModule('package.json');

    console.log(pkg.default);   // the full parsed JSON value
    console.log(pkg.version);   // top-level keys are named exports
})
```

For JavaScript/TypeScript files the module's own namespace passes through
unchanged; the output of every other reader (built-in JSON/YAML/Conf and
user-registered ones) is always wrapped — even if the parsed data happens to
contain an `__esModule` key (`read` of such data likewise returns it
untouched — a literal `__esModule` key never turns data into a module).
The record is read-only: to mutate the loaded data, work with `.default`
(for data records that is the same object `read` returns).

Records additionally carry a private, non-forgeable brand: `isModuleRecord`
tells records produced by `readAsModule()` apart from arbitrary data, and
[`write`](#writer) uses the brand to unwrap `.default` automatically on
write-back.

To pick an export by predicate, the `getModuleExport` helper is available:

```typescript
import { getModuleExport, readAsModule } from 'locter';

(async () => {
    const record = await readAsModule('files/example.ts');

    const found = getModuleExport(record, (key) => key === 'myExport');
    // → { key: 'myExport', value: ... }, or undefined if no key matches
})
```

**Reading a `package.json` field**

`readPackageField` reads a top-level field from the nearest `package.json` — handy for the common `pkg.<your-config-key>` config-loading fallback (vite's `pkg.vite`, eslint's `pkg.eslintConfig`, etc.):

```typescript
import { readPackageField } from 'locter';

(async () => {
    const cwd = process.cwd();

    const value = await readPackageField<{ entry: string }>('myapp', { cwd });
    // → the value of the `myapp` field, or undefined if package.json
    //   or the field is absent.

    // Walk parent directories until a package.json is found:
    const parentValue = await readPackageField('myapp', {
        cwd,
        walkUp: true,
        stopAt: '/repo', // optional ceiling, inclusive
    });
})
```

Throws `LoadError` if the resolved `package.json` is malformed. A sync variant `readPackageFieldSync` is also available.

### Writer

The `write` method serializes a value to a file, dispatched by extension like
`read` — no need to pull `yaml` or a `.conf` serializer into the consuming
application:

```typescript
import { read, readAsModule, write } from 'locter';

(async () => {
    // read → modify → write, fully symmetric
    const config = await read('config.yml');
    config.port = 8080;
    await write('config.yml', config);

    // records produced by readAsModule() are unwrapped automatically —
    // the file receives the plain value, not the record wrapper
    const record = await readAsModule('config.yml');
    record.default.port = 8080;
    await write('config.yml', record);

    // plain values work just as well
    await write('generated/settings.json', { port: 8080 });
})
```

A synchronous variant is also available: `writeSync`.

Write semantics:

- **Missing parent directories are created** (`mkdir -p`).
- Output always ends with a single trailing newline.
- Values that are records produced by `readAsModule()` (detected via the private
  brand — an `__esModule` key in plain data does **not** count) are unwrapped
  to their `.default` value before serialization.
- Module formats (`.js`, `.ts`, …) are **read-only**: `write('config.ts', …)`
  throws `WriteError`, as does writing to a bare module specifier.

An explicit `format` id lifts both restrictions of the last bullet — naming
the format resolves the ambiguity those guards exist for:

```typescript
import { write } from 'locter';

(async () => {
    // scaffold a module file from raw source ('text' bypasses read-only)
    await write('generated/config.ts', 'export default {};', { format: 'text' });

    // extensionless target, explicit format
    await write('.myapprc', { port: 3000 }, { format: 'json' });
})
```

Per-format behavior:

- **JSON** — 4-space indent by default; configurable per instance:
  `new JSONWriter({ indent })` accepts a number of spaces, a literal indent
  string, or `'auto'` (detect and keep the indentation of the existing file).
- **YAML** — *comment-preserving* write-back: when the target file exists, the
  value is grafted into the parsed document, so comments and anchors attached
  to surviving keys survive. Arrays and type-changed nodes are replaced
  wholesale. A corrupt existing file throws instead of being overwritten.

  ```yaml
  # port used by the dev server
  port: 3000
  ```

  ```typescript
  await write('config.yml', { port: 8080 });
  ```

  ```yaml
  # port used by the dev server
  port: 8080
  ```

- **Conf** — the inverse of the reader: nested objects become dot-separated
  `key=value` lines, arrays repeated `key[]=` lines. Round-trips are
  structural, not textual: comments and line order are dropped, and a string
  that parses as another type (`'123'`) reads back as that type (`123`).

**Writing a `package.json` field**

`writePackageField` is the write-side companion of `readPackageField` (same
`cwd` / `walkUp` / `stopAt` semantics): it sets a top-level field of the
nearest `package.json` and writes it back **preserving the file's existing
indentation**.

```typescript
import { writePackageField } from 'locter';

(async () => {
    await writePackageField('myapp', { entry: 'src' }, { cwd: process.cwd() });

    // passing undefined removes the field
    await writePackageField('myapp', undefined);
})
```

Throws `NotFoundError` when no `package.json` could be located. A sync
variant `writePackageFieldSync` is also available.

### Formats

A format couples an extension set with a reader and an optional writer. The
built-in formats are pre-registered:

- **conf** (`.conf`): `ConfReader` + `ConfWriter`
- **json** (`.json`): `JSONReader` + `JSONWriter`
- **yaml** (`.yml`, `.yaml`): `YAMLReader` + `YAMLWriter`
- **text** (`.txt`): `TextReader` + `TextWriter` — raw string content, no
  value coercion (`read('notes.txt')` is the file content; writes accept
  strings only).
- **module** (`.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, `.tsx`,
  `.mtsx`, `.ctsx`): `ModuleReader`
  (read-only) — loads modules independent of the environment (cjs or esm).

To register a format for other file types, use `registerFormat`. Rules are
matched in registration order, **before** the built-ins — registering an
extension a built-in claims (e.g. `.json`) overrides it. The reader and writer
slots are independent: a reader-only rule overrides how `.json` is read
without shadowing the built-in JSON writer (and vice versa).

```typescript
import { registerFormat } from 'locter';

registerFormat({
    test: ['.ext'],
    reader: {
        async read(input: string) {
            // ...
        },
        readSync(input: string) {
            // ...
        },
    },
    writer: {
        async write(path: string, value: unknown) {
            // ...
        },
        writeSync(path: string, value: unknown) {
            // ...
        },
    },
});
```

For text-based formats, extending the abstract `TextFileReader` /
`TextFileWriter` base classes is simpler than implementing the `IReader` /
`IWriter` ports by hand: the bases own UTF-8 I/O, typed error wrapping, and
derive the sync and async surface from a single implementation — only
`parse(content)` respectively `stringify(value)` must be provided. The
built-in JSON/YAML/Conf formats are implemented this way.

```typescript
import { TextFileReader, TextFileWriter, registerFormat } from 'locter';
import { parse, stringify } from 'smol-toml';

class TomlReader extends TextFileReader {
    parse(content: string) {
        return parse(content);
    }
}

class TomlWriter extends TextFileWriter {
    stringify(value: unknown) {
        return stringify(value);
    }
}

registerFormat({
    test: ['.toml'],
    reader: () => new TomlReader(),
    writer: () => new TomlWriter(),
});
```

Instead of instances, the slots accept factory functions (as above) — a
factory is invoked lazily on the first matching input and the first
successfully constructed instance is cached (a factory that throws is retried
on the next match).

Every rule has a stable id (auto-generated, or set explicitly). Registering an
existing id replaces that rule in place; built-in ids (`module`, `conf`,
`json`, `yaml`) are reserved. The registry can be inspected and unwound:

```typescript
import { registerFormat, unregisterFormat, useFormatRegistry } from 'locter';

const registration = registerFormat({ test: ['.json5'], reader: json5Reader });
unregisterFormat(registration.id);          // remove it again

registerFormat({ id: 'json5', test: ['.json5'], reader: otherReader }); // replace by id

const registry = useFormatRegistry();       // the process-global FormatRegistry
registry.entries();                         // [{ id, test, builtIn }, ...] in match order
registry.has('json');                       // true (built-in)
registry.reset();                           // drop all user rules + cached instances
```

The global registry belongs to the **application**. Libraries that need custom
formats should create their own isolated instance instead of mutating the
singleton: `new FormatRegistry({ rules: [...] })`.

**Value codec**

For env-var / key-value style contexts, the lenient *value* codec the `.conf`
format uses per value is exported directly — handy for building lenient
custom formats (or serializing to stores that hold bare strings):

```typescript
import { deserializeValue, serializeValue } from 'locter';

serializeValue(true);          // 'true'
serializeValue(/^a+$/i);       // '/^a+$/i'
serializeValue({ a: 1 });      // '{"a":1}'

deserializeValue('123');       // 123
deserializeValue('{ broken');  // '{ broken' — falls back to the raw string, never throws
```

### Errors

`read` / `write` (and every built-in format) throw a typed subclass of
`LocterError`, so callers can distinguish failure modes without substring
matching on `.message`:

| Class                          | When it's thrown                                        |
|--------------------------------|---------------------------------------------------------|
| `NotFoundError`                | File or module does not exist (`ENOENT`, `MODULE_NOT_FOUND`, `ERR_MODULE_NOT_FOUND`) |
| `LoadError`                    | A reader threw — parse error, runtime/eval error, etc.  |
| `WriteError`                   | A write failed — serialization error, filesystem error, read-only format, corrupt existing YAML target |
| `UnknownExtensionError`        | No rule matched the file's extension                    |
| `LocterError`                  | Base class; matches all of the above                    |

Each error exposes the offending `path` and preserves the underlying error
on `cause`:

```typescript
import { read, NotFoundError, LoadError } from 'locter';

try {
    await read('config.json');
} catch (err) {
    if (err instanceof NotFoundError) {
        console.error(`Config file not found: ${err.path}`);
    } else if (err instanceof LoadError) {
        console.error(`Failed to parse config: ${err.cause}`);
    } else {
        throw err;
    }
}
```

Note that on the write side `ENOENT` stays a `WriteError` — a missing
parent directory is a write failure, not a lookup miss (and `write` creates
missing parents anyway).

`LocterError` extends [`BaseError`](https://github.com/Tada5hi/ebec) from `@ebec/core`, so each instance also carries a `code` (auto-derived from the class name unless overridden — e.g. `'ENOENT'` for `NotFoundError`s thrown by the JSON reader) and a `toJSON()` for structured logging.

Each error class also publishes its `Symbol.for(...)` marker (`LOCTER_ERROR_MARKER`, `LOCTER_NOT_FOUND_ERROR_MARKER`, …), which makes `instanceof` work across realms — useful when consumers end up with duplicate copies of locter in their dependency tree.

### Runtime environments

Locter ships with runtime detection helpers:

- `isJestRuntimeEnvironment()` — true when running under Jest. Built-in: the
  `ModuleReader` falls back to `require()` under Jest to avoid a known
  segmentation fault ([nodejs/node#35889](https://github.com/nodejs/node/issues/35889)).
- `isVitestRuntimeEnvironment()` — true when running under Vitest (checks
  `process.env.VITEST === 'true'`).
- `isTsNodeRuntimeEnvironment()` — true when a `ts-node` register instance is
  active. Built-in: the `ModuleReader`'s async path falls back to its sync
  loading under ts-node.
- `isTsxRuntimeEnvironment()` — true when the process was started through
  [tsx](https://tsx.is) (`tsx script.ts`, `node --import tsx`, or a resolved
  `.../node_modules/tsx/...` loader path). Useful for callers that need to
  know whether TypeScript sources can be executed directly.

#### Using locter with Vitest

Locter's built-in `await import(id)` runs inside `node_modules/locter` and
therefore bypasses Vitest's `vite-node` module graph by default. For most use
cases this is fine, but it produces **duplicate module instances** when test
code statically imports a module and locter dynamically loads the same module
(or a transitive dependency of it). This breaks class identity for libraries
that rely on it (e.g. TypeORM entity metadata).

Use `setModuleReader` to inject an `import` call from user space so Vitest can
rewrite it:

```typescript
// vitest setup file
import { setModuleReader } from 'locter';

setModuleReader({
    load: (id) => import(id),
});
```

`setModuleReader` returns a restore function that re-applies the previous
configuration — useful for scoped overrides:

```typescript
const restore = setModuleReader({ load: (id) => import(id) });
// ...
restore();
```

Alternatively, the same effect can be achieved by inlining locter in
`vitest.config.ts`:

```typescript
export default defineConfig({
    test: {
        server: {
            deps: {
                inline: [/locter/],
            },
        },
    },
});
```

#### Reloading modules

Native `import()` caches every module for the lifetime of the process, so by
default a second `read('agent.ts')` after an edit returns the old code. The
module reader can be switched to a transpiling strategy that loads modules
fresh:

```typescript
import { FormatRegistry } from 'locter';

const registry = new FormatRegistry({
    module: {
        // load through the transpiling loader only (no native import())
        strategy: 'transpile',
        // every read reloads TypeScript files, including their TypeScript imports
        cache: false,
        // don't persist transpiled output (e.g. on a read-only file system)
        transpileCache: false,
        // pin bare specifiers to the host's own installed copies
        alias: { '@my/core': '/app/node_modules/@my/core/dist/index.mjs' },
    },
});

const agent = await registry.read('./agents/foo/agent.ts');
```

| Option           | Default    | Meaning                                                                                 |
|------------------|------------|-----------------------------------------------------------------------------------------|
| `strategy`       | `'native'` | `'native'`: `import()`/`require()` first, transpiling loader as fallback (also for TypeScript that Node's own type stripping can not run, see below). `'transpile'`: transpiling loader only for file paths; bare specifiers are read as with `'native'`. |
| `cache`          | `true`     | Keep loaded modules in memory. `false` requires `strategy: 'transpile'`.                |
| `transpileCache` | on         | Persist transpiled output on disk: `false`, `true`, or a directory path. locter writes into a `locter-r<revision>` subfolder. |
| `alias`          | none       | Map bare specifiers to fixed paths.                                                     |
| `jsx`            | `false`    | Compile JSX syntax: `true` (`React.createElement`) or `{ runtime, importSource, pragma, pragmaFrag }`. |

Node 23.6+ strips TypeScript types itself, but rejects TypeScript it can not
strip: enums, parameter properties and namespaces
(`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`), and decorators (a `SyntaxError` without
a code, also when only an imported file uses them). With `'native'`, such a
TypeScript file is read again through the transpiling loader. Only errors
Node raises before any code of the read file ran count, so no module runs
twice: a `SyntaxError` a module throws while running (e.g. from
`JSON.parse`) is final, and so is a failure in a CommonJS file other than
the read one (CommonJS runs a requiring file first). Invalid TypeScript
(`ERR_INVALID_TYPESCRIPT_SYNTAX`) is not retried either. When the retry
fails as well, its error is thrown as a `LoadError`, or as a
`NotFoundError` when a file or module is missing.

Under `'transpile'`, ESM packages from `node_modules` are still imported
natively by `read`, so they stay one shared instance with the host's own
imports (`instanceof` and identity checks keep working). `readSync` has no
native path there and resolves the `require` condition, so a dual package can
load as a separate CJS copy through it.

The same options are accepted by `new ModuleReader(options)` (e.g. in a rule)
and by `setModuleReader(options)` for the global registry. Two combinations
are rejected with a `LocterError`: `cache: false` with the `'native'`
strategy (native imports cannot be loaded fresh), and custom `load` /
`loadSync` functions with the `'transpile'` strategy.

JSX-family files (`.jsx`, `.tsx`, `.mtsx`, `.ctsx`) always go through the
transpiling loader, because Node cannot load them natively. This applies to
the `'native'` strategy too, unless a custom `load` / `loadSync` is set. JSX
syntax inside them only parses with the `jsx` option:

```typescript
setModuleReader({
    // classic runtime with a custom factory ...
    jsx: { pragma: 'h', pragmaFrag: 'Fragment' },
    // ... or the automatic runtime of a JSX package
    // jsx: { runtime: 'automatic', importSource: 'preact' },
});
```

With the classic runtime, a TypeScript file (`.tsx`) drops an import that
only the JSX output uses (`import { h } from './h'`). Name the pragma in the
file (`/** @jsx h */`) to keep it, or use the automatic runtime.

Legacy decorators (TypeScript's `experimentalDecorators`, e.g. TypeORM
entities) are transpiled with `design:type` metadata, and decorated class
fields are initialized as TypeScript does, in declaration order. Load
`reflect-metadata` yourself if the decorators read that metadata.

Limits of fresh reads:

- `cache: false` reloads TypeScript files (`.ts`, `.mts`, `.cts`). Plain
  JavaScript files (`.js`, `.mjs`, `.cjs`), as entries or as imports of a
  TypeScript file, are loaded by Node itself and stay cached for the life of
  the process.
- With the cache enabled, changing `alias` (via `configure` /
  `setModuleReader`) only affects modules that were not loaded yet; already
  loaded modules are not re-evaluated. Use `cache: false` for that.

## Migration

### Migrating from 3.x

The 4.0 release renames the loader subsystem around the **format** concept
(read + write), reworks registration and dispatch, and normalizes results.
The list below is exhaustive — no other public APIs changed.

**Renames** (clean break, no deprecated aliases):

| 3.x                                  | 4.x                                        |
|--------------------------------------|--------------------------------------------|
| `load` / `loadSync` | `read` / `readSync` (raw: plain data values / module records) or `readAsModule` / `readAsModuleSync` (everything as a module record) |
| `registerLoader` / `unregisterLoader`| `registerFormat` / `unregisterFormat`      |
| `LoaderManager`                      | `FormatRegistry`                           |
| `useLoader`                          | `useFormatRegistry`                        |
| `Loader` type (`execute`/`executeSync`) | `IReader` (`read`/`readSync`) + `IWriter` (`write`/`writeSync`) |
| `JSONLoader` / `YAMLLoader` / `ConfLoader` | `JSONReader`+`JSONWriter` / `YAMLReader`+`YAMLWriter` / `ConfReader`+`ConfWriter` |
| `ModuleLoader`                       | `ModuleReader`                             |
| `setModuleLoader`                    | `setModuleReader`                          |
| `loadPackageField` / `loadPackageFieldSync` | `readPackageField` / `readPackageFieldSync` |
| `LocterLoadError` / `LocterNotFoundError` / `LocterUnknownExtensionError` | `LoadError` / `NotFoundError` / `UnknownExtensionError` — the `LocterError` base class keeps its name |

**Behavioral changes:**

```diff
  // 1. User rules now override built-ins. Registering an extension a
  //    built-in claims (e.g. `.json`) previously had NO effect — the
  //    built-in rule always matched first. It now takes precedence.
  registerFormat({ test: ['.json'], reader: myJson5Reader }); // 4.x: overrides the built-in

  // 2. Plugin-string loaders are removed, and rules use the object form
  //    with independent reader/writer slots. Import the implementation
  //    yourself and register it (optionally lazily, via a factory).
- registerLoader({ test: ['.toml'], loader: 'toml' }); // resolved to @locter/toml, sync require()
+ import { TomlReader, TomlWriter } from '@locter/toml';
+ registerFormat({ test: ['.toml'], reader: () => new TomlReader(), writer: () => new TomlWriter() });

  // 3. The registry no longer implements the loader interface: execute() /
  //    executeSync() become read() / readSync() (accepting LocatorInfo |
  //    string), and findLoader() / resolve() are replaced by
  //    findReader() / findWriter() / builtInReader() / builtInWriter().
- const manager = new LoaderManager();
- await manager.execute('file.json');
+ const registry = new FormatRegistry();
+ await registry.read('file.json');       // mirrors the global read() helper
+ registry.findReader('file.json');       // IReader | undefined
+ registry.builtInReader('module');       // statically typed as ModuleReader

  // 4. Two verbs replace 3.x load(): read() is RAW (the plain parsed
  //    value for data — 3.x data loads map to read() nearly 1:1 — and
  //    the normalized record for modules), while readAsModule() returns
  //    a frozen, null-prototype module record for EVERY format (see
  //    "Module records" above).
  const value = await read('package.json');
  value.version;                         // the plain parsed JSON

  const pkg = await readAsModule('package.json');
  pkg.version;                           // top-level keys as named exports
+ pkg.default;                           // the full parsed value
+ // The record is frozen and null-prototype: code that mutates the
+ // result, relies on Object.prototype, or enumerates/serializes it
+ // must use pkg.default (or read()) instead.

  // 5. ModuleReader.read() / readSync() return the raw module value;
  //    normalization happens exactly once, at the registry boundary. Only
  //    relevant when invoking the reader class directly.
- await new ModuleLoader().execute('file.ts');  // normalized record
+ await new ModuleReader().read('file.ts');     // raw module value
+ await registry.read('file.ts');               // normalized record
```

**Removed from the public surface** (internal plumbing that leaked through the old `export *` barrels; the package now exports a curated, snapshot-tested list):

- Locator internals: `buildLocatorPatterns`, `buildLocatorOptions`, `pathToLocatorInfo`, `buildFilePathWithoutExtension` (deleted — it had no callers). `buildFilePath` and `isLocatorInfo` stay public.
- Record internals: `isESModule`, `toModuleRecord`, `createModuleRecord`. Use `readAsModule()` (which normalizes) / `read()` (raw) and the public `getModuleExport` / `isModuleRecord`.
- Generic helpers: `isObject`, `isSafeObjectKey`, `hasOwnProperty`, `hasStringProperty`, `toArray`, `isFilePath`, `isTypeScriptError`. The domain helpers stay public: `getFileNameExtension` / `removeFileNameExtension` (see [File-name helpers](#file-name-helpers)) and the runtime detection helpers (`isJestRuntimeEnvironment`, `isVitestRuntimeEnvironment`, `isTsNodeRuntimeEnvironment`, `isTsxRuntimeEnvironment`).

**Locator option precedence** — `{ onlyFiles: true, onlyDirectories: true }` used to resolve to *neither* restriction (everything matched); `onlyDirectories: true` now wins. `{ onlyFiles: false }` used to mean directories-only; it now means "no restriction" (files and directories).

**New in 4.0:**

- `write` / `writeSync` with per-format writers (`JSONWriter`, `YAMLWriter`,
  `ConfWriter`), including comment-preserving YAML write-back — see
  [Writer](#writer).
- `writePackageField` / `writePackageFieldSync`.
- `WriteError` + `wrapWriteError`.
- `isModuleRecord` — brand-based detection of records produced by `read()`.
- The ports are exported as `IReader` / `IWriter`, alongside `Rule`,
  `ReaderFactory`, `WriterFactory` — so custom formats can be typed against
  the package.
- The extensions handled by the module reader are exported as
  `MODULE_FILE_EXTENSIONS`.
- `readPackageField` / `readPackageFieldSync` read `package.json` via the
  built-in JSON reader directly: user-registered `.json` rules no longer
  intercept the read, and synthetic record keys (`default`, `__esModule`) no
  longer resolve as package fields.

### Migrating from 2.x

The 3.0 release reshapes a few public surfaces. The list below is exhaustive — no other public APIs changed. (Symbols are shown under their 3.x names; see [Migrating from 3.x](#migrating-from-3x) for the current ones.)

```diff
- import { load, locate } from 'locter';
+ import { load, locate, LocterNotFoundError, LocterLoadError } from 'locter';

  // 1. LocatorOptions.path → cwd
- await locate('config.json', { path: process.cwd() });
+ await locate('config.json', { cwd: process.cwd() });

  // 2. LocatorInfo.path now holds the FULL file path (it was the
  //    containing directory in 2.x). buildFilePath(info) still works in
  //    both versions but is now a near-identity for LocatorInfo inputs.
- const filePath = buildFilePath(info);  // 2.x: composed from .path + .name + .extension
+ const filePath = info.path;            // 3.x: just the path field
+ const dir      = info.directory;       // 3.x: containing directory (the old `info.path`)

  // 3. load() / loadSync() (and every built-in loader) now throw
  //    LocterError subclasses instead of generic Error / ebec BaseError.
  try {
      await load('config.json');
- } catch (err) {
-     if (err.message.includes('ENOENT')) { /* … */ }
+ } catch (err) {
+     if (err instanceof LocterNotFoundError) { /* … */ }
+     else if (err instanceof LocterLoadError) { /* parse error: err.cause */ }
+     else throw err;
  }
```

Additionally:

- The `ebec` runtime dependency is replaced by `@ebec/core`. If you used to import `BaseError` from `ebec`, switch to `@ebec/core`.
- The package is now ESM-only (no `require('locter')`). This change shipped in the 2.x→3.x toolchain modernization commit; mentioned here for completeness.


## License

Made with 💚

Published under [MIT License](./LICENSE).
