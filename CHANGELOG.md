## [4.0.0](https://github.com/tada5hi/locter/compare/v3.0.0...v4.0.0) (2026-07-21)

locter 4.0 turns the library from a locator + loader into a **locator + reader + writer**: one API to locate files, read them raw or as module records, and write them back — sync and async throughout. The exhaustive migration guide (rename table + behavioral notes) lives in the README under [*Migrating from 3.x*](https://github.com/tada5hi/locter#migrating-from-3x).

### ⚠ BREAKING CHANGES

* The loader vocabulary is renamed around the **format** concept: `LoaderManager` → `FormatRegistry` (`useLoader` → `useFormatRegistry`), `registerLoader`/`unregisterLoader` → `registerFormat`/`unregisterFormat` (object form only; rules take independent `reader`/`writer` slots), the `Loader` type → `IReader` plus the new `IWriter`, `JSONLoader`/`YAMLLoader`/`ConfLoader` → `*Reader`+`*Writer` pairs, `ModuleLoader` → `ModuleReader`, `setModuleLoader` → `setModuleReader`, `loadPackageField`(+Sync) → `readPackageField`(+Sync).
* `load`/`loadSync` are replaced by two verbs: `read`/`readSync` return the **raw** parsed value for data formats (mutable, round-trip-symmetric with `write`) and the normalized module record for modules; `readAsModule`/`readAsModuleSync` present **every** result as the uniform, frozen, branded module record. There is deliberately no export named `load` — stale 3.x call sites fail loudly at import time.
* User rules now override built-in formats; plugin-string loaders (`loader: 'toml'`) are removed.
* Locator option precedence: `{ onlyFiles: true, onlyDirectories: true }` now matches directories only (previously everything); `{ onlyFiles: false }` now means no restriction (previously directories only).
* The public surface is curated to a named, snapshot-tested export list: generic internal helpers (`isObject`, `toArray`, `isFilePath`, `pathToLocatorInfo`, `toModuleRecord`, …) are no longer exported — full list and replacements in the README migration section.

### Features

* `write` / `writeSync` — per-format writers dispatched like reads: comment-preserving YAML write-back (Document grafting), JSON with configurable indent incl. `'auto'` (keep the existing file's indentation), rc9-style `.conf` serialization (RegExp/BigInt-safe). Missing parent directories are created, and records produced by `readAsModule()` are unwrapped automatically on round-trips.
* `text` built-in (`.txt`) — `TextReader` / `TextWriter` with raw string semantics: no value coercion, writes accept strings only ([#870](https://github.com/tada5hi/locter/issues/870)).
* `serializeValue` / `deserializeValue` — the lenient value codec (env-var/KV philosophy; shared by the `.conf` format, always returns a string, never throws on parse) ([#870](https://github.com/tada5hi/locter/issues/870)).
* `writePackageField` / `writePackageFieldSync` — set a top-level `package.json` field preserving the file's indentation.
* `readAsModule` / `readAsModuleSync` plus the record helpers `isModuleRecord` / `getModuleExport`.
* `isTsxRuntimeEnvironment()` — tsx process detection alongside the existing runtime helpers.
* `LocterWriteError` + `wrapWriteError` — the typed write-side error surface.
* The test suite runs on an ubuntu + windows CI matrix.

The `4.0.0-beta.*` entries below record how the line evolved during the prerelease phase.

## [4.4.2](https://github.com/tada5hi/locter/compare/v4.4.1...v4.4.2) (2026-12-30)


### Bug Fixes

* **deps-dev:** bump minimatch from 11.0.13 to 11.0.31 ([#937](https://github.com/tada5hi/locter/issues/937)) ([acf1991](https://github.com/tada5hi/locter/commit/acf1991cc70f316ce8aa41955eefe0800bb4c75f))

## [4.4.1](https://github.com/tada5hi/locter/compare/v4.4.0...v4.4.1) (2026-12-27)


### Bug Fixes

* **deps-dev:** bump cross-spawn from 7.0.6 to 7.1.2 ([#929](https://github.com/tada5hi/locter/issues/929)) ([d2c9053](https://github.com/tada5hi/locter/commit/d2c9053fd23792a7926e46cbf3f1b4c9158a976c))
* **deps-dev:** bump minimatch from 11.0.8 to 11.0.10 ([#931](https://github.com/tada5hi/locter/issues/931)) ([a6f55ef](https://github.com/tada5hi/locter/commit/a6f55ef32f9e354e1ba2be1f50589fe31bac342f))
* **deps:** bump tada5hi/monoship from 2.2.1 to 2.4.0 ([#932](https://github.com/tada5hi/locter/issues/932)) ([96bb387](https://github.com/tada5hi/locter/commit/96bb387c22fff4425890c1206e610c695ed95430))
* **deps:** bump the minorandpatch group across 1 directory with 6 updates ([#934](https://github.com/tada5hi/locter/issues/934)) ([aa9baf7](https://github.com/tada5hi/locter/commit/aa9baf7563320c75fa38b3698c61783812026c1d))
* **locator:** return matches in a stable order ([#936](https://github.com/tada5hi/locter/issues/936)) ([9dc506b](https://github.com/tada5hi/locter/commit/9dc506b7f3803ce787114f96b3064c8736237250))

## [4.4.0](https://github.com/tada5hi/locter/compare/v4.3.0...v4.4.0) (2026-11-30)


### Features

* **format:** load jsx and tsx modules with a jsx reader option ([#927](https://github.com/tada5hi/locter/issues/927)) ([fd296fa](https://github.com/tada5hi/locter/commit/fd296faff36180009cf5e5ff619fedb8dda1610f))


### Bug Fixes

* **format:** retry TypeScript that Node can not strip with the transpiling loader ([#925](https://github.com/tada5hi/locter/issues/925)) ([ac6b3a5](https://github.com/tada5hi/locter/commit/ac6b3a5812b325b7458944889acdf3a6e79d04a3))

## [4.3.0](https://github.com/tada5hi/locter/compare/v4.2.0...v4.3.0) (2026-11-20)


### Features

* add defaultConditions option to resolveModule ([#920](https://github.com/tada5hi/locter/issues/920)) ([0ddd656](https://github.com/tada5hi/locter/commit/0ddd6564cfeb687eac2fd31cc33fd6b189c6f305))
* **format:** configurable module reader with a transpile strategy ([#922](https://github.com/tada5hi/locter/issues/922)) ([0153662](https://github.com/tada5hi/locter/commit/0153662d3a8adcf999efa18ef1d59eccd37f9e19))

## [4.2.0](https://github.com/tada5hi/locter/compare/v4.1.2...v4.2.0) (2026-11-20)


### Features

* add resolveModule for specifier resolution with export conditions ([#919](https://github.com/tada5hi/locter/issues/919)) ([eed34c8](https://github.com/tada5hi/locter/commit/eed34c8a4fa1e50d72b6c7bfcfdee588975285c0))


### Bug Fixes

* **ci:** publish with an explicit npm provenance attestation ([#918](https://github.com/tada5hi/locter/issues/918)) ([7179fb1](https://github.com/tada5hi/locter/commit/7179fb10f549042fb162a6f58fd45dc9c683b5bd)), closes [#915](https://github.com/tada5hi/locter/issues/915)
* **deps:** bump tada5hi/monoship from 2.1.0 to 2.2.0 ([#902](https://github.com/tada5hi/locter/issues/902)) ([d3e9807](https://github.com/tada5hi/locter/commit/d3e980782082b487256e53e9f2efbc5a689cfc90))
* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#913](https://github.com/tada5hi/locter/issues/913)) ([8adf0e3](https://github.com/tada5hi/locter/commit/8adf0e3d3c36584944b8c85901ba2763094221dc))

## [4.1.2](https://github.com/tada5hi/locter/compare/v4.1.1...v4.1.2) (2026-10-28)


### Bug Fixes

* **deps-dev:** bump baseline-browser-mapping from 2.10.31 to 2.11.22 ([#892](https://github.com/tada5hi/locter/issues/892)) ([d5ca25d](https://github.com/tada5hi/locter/commit/d5ca25d9d8f2a81e25bce1049aa2ea98c5e34c69))
* **deps-dev:** bump brace-expansion from 5.0.6 to 5.0.12 ([#896](https://github.com/tada5hi/locter/issues/896)) ([ffdde73](https://github.com/tada5hi/locter/commit/ffdde73edec39c9f46a483bae9c12058d6382869))
* **deps-dev:** bump browserslist from 4.28.2 to 4.28.8 ([#889](https://github.com/tada5hi/locter/issues/889)) ([5373e3c](https://github.com/tada5hi/locter/commit/5373e3c0e1f9766c503cad3d441c91e9a3cfddd0))
* **deps-dev:** bump fast-uri from 3.1.2 to 3.1.9 ([#901](https://github.com/tada5hi/locter/issues/901)) ([99ecc92](https://github.com/tada5hi/locter/commit/99ecc92a0e27acf93e7cb8f50109217fa2119a63))
* **deps-dev:** bump js-yaml from 4.3.0 to 4.3.2 ([#894](https://github.com/tada5hi/locter/issues/894)) ([e7602c6](https://github.com/tada5hi/locter/commit/e7602c6e4b4f5356bfe7e4037fd9f311e285237a))
* **deps-dev:** bump source-map-js from 1.2.1 to 1.2.2 ([#897](https://github.com/tada5hi/locter/issues/897)) ([a155c6e](https://github.com/tada5hi/locter/commit/a155c6e5afd0cc35fcfd4be77cbcf9779a0b0880))
* **deps-dev:** bump vite from 8.3.0 to 8.3.5 ([#898](https://github.com/tada5hi/locter/issues/898)) ([3874d6d](https://github.com/tada5hi/locter/commit/3874d6d45322c666cf53efad2228691918044929))
* **deps-dev:** bump vitest from 4.1.10 to 4.1.11 ([#893](https://github.com/tada5hi/locter/issues/893)) ([31672e8](https://github.com/tada5hi/locter/commit/31672e81cc68196e7c645384ba8380049b69663d))
* **deps:** bump tada5hi/monoship from 2 to 2.1.0 ([#879](https://github.com/tada5hi/locter/issues/879)) ([bb22ab4](https://github.com/tada5hi/locter/commit/bb22ab4f2d8050ac33855e083ffca0996ae8ba67))

## [4.1.1](https://github.com/tada5hi/locter/compare/v4.1.0...v4.1.1) (2026-08-24)


### Bug Fixes

* **deps:** bump @ebec/core in the minorandpatch group ([#883](https://github.com/tada5hi/locter/issues/883)) ([af156c6](https://github.com/tada5hi/locter/commit/af156c61f88e923a40354ffee59a2ffe3816b0f0))
* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#876](https://github.com/tada5hi/locter/issues/876)) ([8d79c31](https://github.com/tada5hi/locter/commit/8d79c31f5148bfe19d64c404f58fffdd8535a481))
* detect ts-node from the process arguments as well as the marker ([#885](https://github.com/tada5hi/locter/issues/885)) ([4879db3](https://github.com/tada5hi/locter/commit/4879db310cc1cf6509f87868fe4e03236c097212))

## [4.1.0](https://github.com/tada5hi/locter/compare/v4.0.0...v4.1.0) (2026-07-21)


### Features

* add per-call format override and unprefixed error classes ([#872](https://github.com/tada5hi/locter/issues/872)) ([4dc89f2](https://github.com/tada5hi/locter/commit/4dc89f2e10ed5dabc4a9f6088c3247eb8f0ac68b))

## [4.0.0-beta.2](https://github.com/tada5hi/locter/compare/v4.0.0-beta.1...v4.0.0-beta.2) (2026-07-20)


### Features

* keep the file-name extension helpers public ([#866](https://github.com/tada5hi/locter/issues/866)) ([9463e48](https://github.com/tada5hi/locter/commit/9463e489d0a44053d798d3e0e203c434970adbef))

## [4.0.0-beta.1](https://github.com/tada5hi/locter/compare/v4.0.0-beta.0...v4.0.0-beta.1) (2026-07-20)


### ⚠ BREAKING CHANGES

* **format:** within the 4.0 beta line, read()/readSync() no longer wrap data formats in module records - use readAsModule()/Sync() for the uniform record shape. A literal __esModule key in parsed data is never treated as a module. There is deliberately still no export named load - stale 3.x call sites fail loudly at import time.

### Features

* **format:** split read (raw) from readAsModule (module records) ([#863](https://github.com/tada5hi/locter/issues/863)) ([0f276e8](https://github.com/tada5hi/locter/commit/0f276e8d762340df9aeb20871877d739379769d0))

## [4.0.0-beta.0](https://github.com/tada5hi/locter/compare/v3.0.0...v4.0.0-beta.0) (2026-07-20)


### ⚠ BREAKING CHANGES

The 4.0 line renames the loader subsystem around the **format** concept and adds a write side. The exhaustive migration guide (rename table + behavioral notes) lives in the README under [*Migrating from 3.x*](https://github.com/tada5hi/locter#migrating-from-3x). Summary:

* Public verbs renamed: `load`/`loadSync` → `read`/`readSync`; `registerLoader`/`unregisterLoader` → `registerFormat`/`unregisterFormat` (object form only); `loadPackageField`(+Sync) → `readPackageField`(+Sync); `setModuleLoader` → `setModuleReader`.
* Classes and ports: `LoaderManager` → `FormatRegistry` (`useLoader` → `useFormatRegistry`); the `Loader` type → `IReader` (`read`/`readSync`) plus the new `IWriter` (`write`/`writeSync`); `JSONLoader`/`YAMLLoader`/`ConfLoader` → `*Reader`+`*Writer` pairs; `ModuleLoader` → `ModuleReader`; rules take independent `reader`/`writer` slots.
* User rules now override built-in formats; plugin-string loaders (`loader: 'toml'`) are removed.
* Every `read()` result is a frozen, null-prototype module record (`.default` always holds the value); records carry a private brand that `write()` unwraps on round-trips. `ModuleReader.read()` returns the raw module value — normalization happens once, at the registry boundary.
* Locator option precedence: `{ onlyFiles: true, onlyDirectories: true }` now matches directories only (previously everything); `{ onlyFiles: false }` now means no restriction (previously directories only).
* The public surface is curated: internal helpers (`isObject`, `toArray`, `isFilePath`, `pathToLocatorInfo`, `toModuleRecord`, `getFileNameExtension`, `removeFileNameExtension`, …) are no longer exported — full list and replacements in the README migration section.

### Features

* **format:** read/write API - rename load() to read(), add write() with per-format writers ([#861](https://github.com/tada5hi/locter/issues/861)) ([0f2fb13](https://github.com/tada5hi/locter/commit/0f2fb1338b1e1164c0c00511567bbe0951cd6c4f))


### Bug Fixes

* **loader:** normalize every load() result to a module record ([#850](https://github.com/tada5hi/locter/issues/850)) ([7e5dc09](https://github.com/tada5hi/locter/commit/7e5dc09b51a4bfb36665e02f9465104167d64ec8))


### Code Refactoring

* **loader:** derive built-in dispatch from a single registry ([#855](https://github.com/tada5hi/locter/issues/855)) ([0ce655f](https://github.com/tada5hi/locter/commit/0ce655f4fda7ad1bdec38474d8d5deadac5cf197))
* **loader:** normalize module records once at the registry boundary ([#856](https://github.com/tada5hi/locter/issues/856)) ([4ed3cdb](https://github.com/tada5hi/locter/commit/4ed3cdb87d06fda0f7df460d928811609b0381b7))
* pre-v4 cleanup - locator option precedence and curated public API ([#862](https://github.com/tada5hi/locter/issues/862)) ([802f34d](https://github.com/tada5hi/locter/commit/802f34daeafd14ceac8b8216a5368504450bdaa4))

## [3.0.0](https://github.com/tada5hi/locter/compare/v2.2.1...v3.0.0) (2026-05-21)


### ⚠ BREAKING CHANGES

* locter now depends on `flat@^6` instead of `flat@^5`. Consumers that explicitly install `flat` themselves should update.
* **locator:** `LocatorOptions.path` / `LocatorOptionsInput.path` are renamed to `cwd`. Update call sites:
* **errors:** load() / loadSync() (and every built-in loader) now throw LocterError subclasses instead of generic Error / ebec BaseError. The ebec package is replaced by @ebec/core.
* **locator:** `LocatorInfo.path` is removed; use `directory` for the containing directory or `filePath` for the full path to the file.
* Package is now ESM-only. The CJS entry point (dist/index.cjs / require('locter')) has been removed.

### Features

* **errors:** cross-realm instanceof via @ebec/core markers ([117b670](https://github.com/tada5hi/locter/commit/117b670406dd4db7e7ad3049171fab05b5f73f77))
* **errors:** typed error hierarchy for load() failures ([#833](https://github.com/tada5hi/locter/issues/833)) ([cccb95b](https://github.com/tada5hi/locter/commit/cccb95b0b0a35d2e54c986f3453fc897154d9a93))
* **loader:** add `loadPackageField` helper ([#837](https://github.com/tada5hi/locter/issues/837)) ([9c2961b](https://github.com/tada5hi/locter/commit/9c2961b562ebb2bc55bd922839aed3004391be47))
* **loader:** allow injecting a custom module load/loadSync (closes [#826](https://github.com/tada5hi/locter/issues/826)) ([#831](https://github.com/tada5hi/locter/issues/831)) ([939a777](https://github.com/tada5hi/locter/commit/939a77745fa9ee23f48d96d952b76d34057af5fc))
* **locator:** add `dot` option to include dotfiles (closes [#481](https://github.com/tada5hi/locter/issues/481)) ([#834](https://github.com/tada5hi/locter/issues/834)) ([e10be90](https://github.com/tada5hi/locter/commit/e10be902d9fcdb52631ba3b3b60ffc429cbb902f))
* **locator:** add `locateUp` for parent-directory walk discovery ([#835](https://github.com/tada5hi/locter/issues/835)) ([d26d754](https://github.com/tada5hi/locter/commit/d26d7540603f49baf6a283aac7bfd812310bee92))
* **locator:** rename LocatorInfo.path to directory and add filePath ([#832](https://github.com/tada5hi/locter/issues/832)) ([1084a58](https://github.com/tada5hi/locter/commit/1084a58df3d419451b6e6c7364d55194087a99c8))
* **locator:** rename LocatorOptions.path to .cwd ([c1bfef2](https://github.com/tada5hi/locter/commit/c1bfef254675a813c70450458f8a250c7aa57ed2))


### Miscellaneous Chores

* modernize toolchain (esm-only, tsdown, vitest, eslint 10) ([#827](https://github.com/tada5hi/locter/issues/827)) ([c38df1f](https://github.com/tada5hi/locter/commit/c38df1f207da46b26be9b1656b06b0b2a3f6c076))
* v3 release prep — flat 6, YAMLLoader export, migration guide ([#838](https://github.com/tada5hi/locter/issues/838)) ([0e442da](https://github.com/tada5hi/locter/commit/0e442daa5e0e601a7c2bdbaf3b43f89ec11cb254))

## [2.2.1](https://github.com/tada5hi/locter/compare/v2.2.0...v2.2.1) (2025-11-24)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#798](https://github.com/tada5hi/locter/issues/798)) ([34dd5ac](https://github.com/tada5hi/locter/commit/34dd5aced5588304e36a046db2fdde0b00d19c32))

## [2.2.0](https://github.com/tada5hi/locter/compare/v2.1.6...v2.2.0) (2025-08-09)


### Features

* update depdencies & replaced semantic-release witht release-please ([1fec204](https://github.com/tada5hi/locter/commit/1fec204e50ec0d725003cb1680617f2aee50e620))


### Bug Fixes

* **types:** export type definitions ([#769](https://github.com/tada5hi/locter/issues/769)) ([8b21435](https://github.com/tada5hi/locter/commit/8b21435d7c99f37fd31bd01a643b2c8e5ab22b41))

## [2.1.6](https://github.com/tada5hi/locter/compare/v2.1.5...v2.1.6) (2025-01-24)


### Bug Fixes

* **deps:** bump the minorandpatch group with 13 updates ([#753](https://github.com/tada5hi/locter/issues/753)) ([7dd1b67](https://github.com/tada5hi/locter/commit/7dd1b677b0fef258b758fd1ea2dd636b75f53d46))

## [2.1.5](https://github.com/tada5hi/locter/compare/v2.1.4...v2.1.5) (2024-11-06)


### Bug Fixes

* **deps:** bump jiti from 2.3.3 to 2.4.0 ([#689](https://github.com/tada5hi/locter/issues/689)) ([c213f9b](https://github.com/tada5hi/locter/commit/c213f9bd84c1302d034ccdf27154a164349bea1e))
* **deps:** bump yaml from 2.5.1 to 2.6.0 ([#665](https://github.com/tada5hi/locter/issues/665)) ([0af3af7](https://github.com/tada5hi/locter/commit/0af3af75f3c151ebbe2847edf95e1360fcc216a3))

## [2.1.4](https://github.com/tada5hi/locter/compare/v2.1.3...v2.1.4) (2024-10-11)


### Bug Fixes

* use native import for load fn ([68b1af9](https://github.com/tada5hi/locter/commit/68b1af90e212daa8831bc6c9327147020a51c331))

## [2.1.3](https://github.com/tada5hi/locter/compare/v2.1.2...v2.1.3) (2024-10-08)


### Bug Fixes

* **deps:** bump jiti from 2.0.0 to 2.3.3 ([#661](https://github.com/tada5hi/locter/issues/661)) ([69fe6d3](https://github.com/tada5hi/locter/commit/69fe6d3dd23e3ed684cd23d97d249891857ab709))

## [2.1.2](https://github.com/tada5hi/locter/compare/v2.1.1...v2.1.2) (2024-09-26)


### Bug Fixes

* **deps:** bump jiti to v2.x ([ddfd90c](https://github.com/tada5hi/locter/commit/ddfd90ceabbb8f4d60e5895bbc2611ffc86a251d))
* **deps:** bump yaml from 2.5.0 to 2.5.1 ([#625](https://github.com/tada5hi/locter/issues/625)) ([d3f630e](https://github.com/tada5hi/locter/commit/d3f630e45af4d7dd96a416f6d4c9b1daeef71e61))

## [2.1.1](https://github.com/tada5hi/locter/compare/v2.1.0...v2.1.1) (2024-08-23)


### Bug Fixes

* add missing .yaml extension for loader manager ([0e56ab4](https://github.com/tada5hi/locter/commit/0e56ab4517d6c7c333a021973a60042e7f97f0f3))
* **deps:** bump jiti from 1.21.0 to 1.21.6 ([#544](https://github.com/tada5hi/locter/issues/544)) ([7f24ea9](https://github.com/tada5hi/locter/commit/7f24ea9ac1d3c0def487a4b45013bcd216810e45))
* **deps:** bump yaml from 2.4.1 to 2.4.5 ([#543](https://github.com/tada5hi/locter/issues/543)) ([790c080](https://github.com/tada5hi/locter/commit/790c0805b4ab0e0b9b4d97151c48bb6272f50484))
* **deps:** bump yaml from 2.4.5 to 2.5.0 ([#580](https://github.com/tada5hi/locter/issues/580)) ([cd29c41](https://github.com/tada5hi/locter/commit/cd29c41ff2561d98e6318f098c4b24788be30ec1))

# [2.1.0](https://github.com/tada5hi/locter/compare/v2.0.2...v2.1.0) (2024-04-02)


### Bug Fixes

* **deps:** bump destr from 2.0.2 to 2.0.3 ([#475](https://github.com/tada5hi/locter/issues/475)) ([4955630](https://github.com/tada5hi/locter/commit/4955630455565ad6b8d66b3b900e3f374a2b27be))
* **deps:** bump yaml from 2.3.4 to 2.4.1 ([#473](https://github.com/tada5hi/locter/issues/473)) ([7d450ec](https://github.com/tada5hi/locter/commit/7d450ec1be975e4f46b4660c3df7079a70780675))


### Features

* add locator onlyFiles & onlyDirectories option ([#469](https://github.com/tada5hi/locter/issues/469)) ([147e824](https://github.com/tada5hi/locter/commit/147e8245ac40c56a5265fd5c95c2acef3a89690b))

## [2.0.2](https://github.com/tada5hi/locter/compare/v2.0.1...v2.0.2) (2024-01-18)


### Bug Fixes

* nested default exports with using dynamic import ([9cf3e36](https://github.com/tada5hi/locter/commit/9cf3e366e49ec6c441b8259ecd5b4c449189456a))

## [2.0.1](https://github.com/tada5hi/locter/compare/v2.0.0...v2.0.1) (2024-01-18)


### Bug Fixes

* use require for async loading in jest environment ([878ab64](https://github.com/tada5hi/locter/commit/878ab64085254dcba4d7510a6d8f51a90991ebff))

# [2.0.0](https://github.com/tada5hi/locter/compare/v1.3.0...v2.0.0) (2024-01-18)


### Features

* add typescript error check utility ([0735473](https://github.com/tada5hi/locter/commit/0735473bd2d29987b43a0a57982845417fd4e406))
* refactor module loader ([a8ab89d](https://github.com/tada5hi/locter/commit/a8ab89da838134625760f756dee2d454cac8521a))


### BREAKING CHANGES

* get module export api changed

# [1.3.0](https://github.com/tada5hi/locter/compare/v1.2.3...v1.3.0) (2024-01-09)


### Features

* replaced glob with fast-glob ([216e4ef](https://github.com/tada5hi/locter/commit/216e4ef971404ba8b6decf10fc0841c0710dd9b4))
* simplified get module export ([6a759c7](https://github.com/tada5hi/locter/commit/6a759c716dc22aaae089a4b27df2024b5964ebac))
* yaml loader ([a92b445](https://github.com/tada5hi/locter/commit/a92b445e2c8cb1750922bee3c5e3f23c89aa07f6))

## [1.2.3](https://github.com/tada5hi/locter/compare/v1.2.2...v1.2.3) (2023-11-25)


### Bug Fixes

* bump (dev-) dependencies ([d26237d](https://github.com/tada5hi/locter/commit/d26237d264f68433145115347a333ea3977c3a79))
* **deps:** bump destr from 2.0.0 to 2.0.1 ([#372](https://github.com/tada5hi/locter/issues/372)) ([eaa078d](https://github.com/tada5hi/locter/commit/eaa078d57237f0e61ec7130d29d887dd7978ee23))
* **deps:** bump destr from 2.0.0 to 2.0.1 ([#372](https://github.com/tada5hi/locter/issues/372)) ([ac38c56](https://github.com/tada5hi/locter/commit/ac38c56f3e6a48a50d0126f362fa98dd711cc4ba))
* **deps:** bump glob from 10.3.3 to 10.3.4 ([#373](https://github.com/tada5hi/locter/issues/373)) ([7631de4](https://github.com/tada5hi/locter/commit/7631de40916d6bfbe39ac0c8a45d75658c932401))
* **deps:** bump glob from 10.3.3 to 10.3.4 ([#373](https://github.com/tada5hi/locter/issues/373)) ([df9181b](https://github.com/tada5hi/locter/commit/df9181b75a0ad02ca5147f0d8b524848d1926b09))

## [1.2.2](https://github.com/tada5hi/locter/compare/v1.2.1...v1.2.2) (2023-09-02)


### Bug Fixes

* **deps:** bump ebec from 1.1.0 to 1.1.1 ([#368](https://github.com/tada5hi/locter/issues/368)) ([63bb048](https://github.com/tada5hi/locter/commit/63bb0481c84666bcf11bfff6459243399d68bc03))
* **deps:** bump jiti from 1.19.1 to 1.19.3 ([#367](https://github.com/tada5hi/locter/issues/367)) ([eda17d0](https://github.com/tada5hi/locter/commit/eda17d01ee98e09f43f947454283e00be8427954))

## [1.2.1](https://github.com/tada5hi/locter/compare/v1.2.0...v1.2.1) (2023-07-24)


### Bug Fixes

* **deps:** bump glob to v10.x ([af38163](https://github.com/tada5hi/locter/commit/af38163fdfee064ca2140d86a884f04f990e048c))

# [1.2.0](https://github.com/tada5hi/locter/compare/v1.1.3...v1.2.0) (2023-07-20)


### Features

* optimize remove file name extension ([fb6edfb](https://github.com/tada5hi/locter/commit/fb6edfb7390490acc6b9c55a976dec089ae3497b))

## [1.1.3](https://github.com/tada5hi/locter/compare/v1.1.2...v1.1.3) (2023-07-18)


### Bug Fixes

* **deps:** bump destr to v2.0 ([99e5c31](https://github.com/tada5hi/locter/commit/99e5c3172ebd40d1fe7711e8e2351dbb5f8446fb))
* **deps:** bump ebec from 1.0.0 to 1.1.0 ([#299](https://github.com/tada5hi/locter/issues/299)) ([dc41409](https://github.com/tada5hi/locter/commit/dc414099b275d1088c056066045879fcea6194a7))
* **deps:** bump jiti from 1.18.2 to 1.19.1 ([#326](https://github.com/tada5hi/locter/issues/326)) ([dfa7473](https://github.com/tada5hi/locter/commit/dfa7473ecf796f0e9225d63966a30e00c4318272))

## [1.1.2](https://github.com/tada5hi/locter/compare/v1.1.1...v1.1.2) (2023-05-29)


### Bug Fixes

* append file extension for esm unsupported url scheme error ([fa308b8](https://github.com/tada5hi/locter/commit/fa308b8b3cabd6df612426f5609cc8d95e7df32f))

## [1.1.1](https://github.com/tada5hi/locter/compare/v1.1.0...v1.1.1) (2023-05-29)


### Bug Fixes

* don't use fallback for module loading  on syntax/reference-error ([a6c9009](https://github.com/tada5hi/locter/commit/a6c90094cef9fa3a7e8c664b42667cc1c429bdca))

# [1.1.0](https://github.com/tada5hi/locter/compare/v1.0.11...v1.1.0) (2023-03-27)


### Features

* add built-in conf loader ([cc50423](https://github.com/tada5hi/locter/commit/cc504235d873edba0301db10b35ac6126d1a9307))

## [1.0.11](https://github.com/tada5hi/locter/compare/v1.0.10...v1.0.11) (2023-03-26)


### Bug Fixes

* **deps:** bump ebec from 0.2.1 to 1.0.0 ([#231](https://github.com/tada5hi/locter/issues/231)) ([fa5c0f3](https://github.com/tada5hi/locter/commit/fa5c0f3dcd1f29e8aae9468274b9479222f4f007))
* **deps:** bump glob from 9.3.0 to 9.3.2 ([#235](https://github.com/tada5hi/locter/issues/235)) ([6b563f8](https://github.com/tada5hi/locter/commit/6b563f8f4ed922a13eb34969e0b8e73c62e9e094))

## [1.0.10](https://github.com/tada5hi/locter/compare/v1.0.9...v1.0.10) (2023-03-17)


### Bug Fixes

* **deps:** bump glob from 9.2.1 to 9.3.0 ([#225](https://github.com/tada5hi/locter/issues/225)) ([2697879](https://github.com/tada5hi/locter/commit/26978794cc60ce0ccbc0ec79670618551857610d))
* **deps:** bump jiti from 1.17.2 to 1.18.2 ([#227](https://github.com/tada5hi/locter/issues/227)) ([232e3fd](https://github.com/tada5hi/locter/commit/232e3fd2fa8c5a6d1cb8875aed184e61d10fe599))

## [1.0.9](https://github.com/tada5hi/locter/compare/v1.0.8...v1.0.9) (2023-03-10)


### Bug Fixes

* reading module export item ([adf4115](https://github.com/tada5hi/locter/commit/adf4115c3b91cdad983ddf79a855e82051356f50))
* set module export value type to any ([7154898](https://github.com/tada5hi/locter/commit/71548986b4e64fa64c32f406e7b5d3ace3f0259e))

## [1.0.8](https://github.com/tada5hi/locter/compare/v1.0.7...v1.0.8) (2023-03-10)


### Bug Fixes

* **deps:** bump jiti from 1.17.1 to 1.17.2 ([#211](https://github.com/tada5hi/locter/issues/211)) ([6efd49a](https://github.com/tada5hi/locter/commit/6efd49a6be3a2be9151308a4d824927a1dee440d))
* enhanced module loading ([b7c99c6](https://github.com/tada5hi/locter/commit/b7c99c61c49baa4a9d9e8b2bbe5d541957b4bd24))

## [1.0.7](https://github.com/tada5hi/locter/compare/v1.0.6...v1.0.7) (2023-03-05)


### Bug Fixes

* enhance exception handling ([3b741b1](https://github.com/tada5hi/locter/commit/3b741b16f7f5ac164bdd5d5ca3d15dd6b974548c))
* optimized file path building ([cea0141](https://github.com/tada5hi/locter/commit/cea014131943bcbec8d1a6eae721103403d3bf27))

## [1.0.6](https://github.com/tada5hi/locter/compare/v1.0.5...v1.0.6) (2023-02-28)


### Bug Fixes

* **deps:** bump glob to v9 + simplified commitlint config ([1cf0baa](https://github.com/tada5hi/locter/commit/1cf0baad662ddf1bd28ebf6c6e1fe62844e2dac8))

## [1.0.5](https://github.com/tada5hi/locter/compare/v1.0.4...v1.0.5) (2023-02-17)


### Bug Fixes

* don't use esm resolver ([9a6c627](https://github.com/tada5hi/locter/commit/9a6c627281fa8fe13cae0aea174b2fa8ccb74c4d))

## [1.0.4](https://github.com/tada5hi/locter/compare/v1.0.3...v1.0.4) (2023-02-17)


### Bug Fixes

* **deps:** bump jiti from 1.17.0 to 1.17.1 ([#188](https://github.com/tada5hi/locter/issues/188)) ([fc7ca49](https://github.com/tada5hi/locter/commit/fc7ca4925ea5fe8516d28a3ab3809a1c533b9146))

## [1.0.3](https://github.com/tada5hi/locter/compare/v1.0.2...v1.0.3) (2023-02-14)


### Bug Fixes

* append file extension for loading by file-info ([122e3f9](https://github.com/tada5hi/locter/commit/122e3f9f3c2340d07b3c5cad6a420f8ae63ce41a))

## [1.0.2](https://github.com/tada5hi/locter/compare/v1.0.1...v1.0.2) (2023-02-14)


### Bug Fixes

* **deps:** bump jiti from 1.16.2 to 1.17.0 ([#175](https://github.com/tada5hi/locter/issues/175)) ([1df7fc4](https://github.com/tada5hi/locter/commit/1df7fc415f8473548e183c439e99830977f94aa9))

## [1.0.1](https://github.com/tada5hi/locter/compare/v1.0.0...v1.0.1) (2023-02-07)


### Bug Fixes

* change return type of load and loadSync ([1613372](https://github.com/tada5hi/locter/commit/1613372e1931ba5d9a5bde124feb5827e794a5d7))

# [1.0.0](https://github.com/tada5hi/locter/compare/v0.8.2...v1.0.0) (2023-02-07)


### Features

* refactored code base and public api ([a864805](https://github.com/tada5hi/locter/commit/a864805d031118d5d7beaad5fd9713bf0d96f097))


### BREAKING CHANGES

* public api changed

## [0.8.2](https://github.com/tada5hi/locter/compare/v0.8.1...v0.8.2) (2023-01-31)


### Bug Fixes

* compatibility issues with ts-node ([da3db7f](https://github.com/tada5hi/locter/commit/da3db7f231918525ccbf5e70aa083f02fb8ba48e))

## [0.8.1](https://github.com/tada5hi/locter/compare/v0.8.0...v0.8.1) (2023-01-31)


### Bug Fixes

* fallback to require for jest env, due segmentation fault ([c514882](https://github.com/tada5hi/locter/commit/c51488216591ef8e07cfd056ecc2f95b6e14d35d))

# [0.8.0](https://github.com/tada5hi/locter/compare/v0.7.1...v0.8.0) (2023-01-30)


### Bug Fixes

* added missing loader exports ([7bcc6fb](https://github.com/tada5hi/locter/commit/7bcc6fb23074bb5fb4f3f0fd65e174519882d1a8))
* **deps:** bump dependencies ([cf93b11](https://github.com/tada5hi/locter/commit/cf93b11da042707d0d73b80b293acd1ab4c38657))


### Features

* enable just in time compilation/transpiling for esm & ts files ([732bb4b](https://github.com/tada5hi/locter/commit/732bb4baa802e8d22d3261baccb42f8ebf934bdd))

## [0.7.1](https://github.com/tada5hi/locter/compare/v0.7.0...v0.7.1) (2023-01-17)


### Bug Fixes

* **deps:** bump glob from 8.0.3 to 8.1.0 ([403b309](https://github.com/tada5hi/locter/commit/403b30913dc6abc080f021f3234f7a48debc4cb4))

# [0.7.0](https://github.com/tada5hi/locter/compare/v0.6.2...v0.7.0) (2023-01-14)


### Features

* stricter file loader + enhanced cjs/esm build ([85b7e70](https://github.com/tada5hi/locter/commit/85b7e70c2c30af4418dacf64d1fc4e32c8ad3e8e))

## [0.6.2](https://github.com/tada5hi/locter/compare/v0.6.1...v0.6.2) (2023-01-07)


### Bug Fixes

* **deps:** bump json5 from 1.0.1 to 1.0.2 ([118696d](https://github.com/tada5hi/locter/commit/118696d308fd4a04dfe0ba1a8ec7290ad8497dfa))

## [0.6.1](https://github.com/tada5hi/locter/compare/v0.6.0...v0.6.1) (2022-12-19)


### Bug Fixes

* transpile dynamic imports for cjs to require ([5a62235](https://github.com/tada5hi/locter/commit/5a62235c0b3dba59e773154f7f352edeef8e2807))

# [0.6.0](https://github.com/tada5hi/locter/compare/v0.5.3...v0.6.0) (2022-12-01)


### Features

* accept multiple inputs for loading json ([7a81c7a](https://github.com/tada5hi/locter/commit/7a81c7a6af6f08f1dd77ea83f32365436425dbaa))
* better error handling for script loading ([8f18261](https://github.com/tada5hi/locter/commit/8f182613ea67e01725f19ecc45b32d0dfed093d2))

## [0.5.3](https://github.com/tada5hi/locter/compare/v0.5.2...v0.5.3) (2022-11-30)


### Bug Fixes

* guarantee that option is not already set on load error ([b1736dd](https://github.com/tada5hi/locter/commit/b1736dd00211f1c85351f384f3df3195a3abeb01))

## [0.5.2](https://github.com/tada5hi/locter/compare/v0.5.1...v0.5.2) (2022-11-29)


### Bug Fixes

* sync script loading with fallback for appending extension ([b988e0f](https://github.com/tada5hi/locter/commit/b988e0ff8e55d501f0c08a89616116d3706d8053))

## [0.5.1](https://github.com/tada5hi/locter/compare/v0.5.0...v0.5.1) (2022-11-29)


### Bug Fixes

* enhance async script loader ([f6091fa](https://github.com/tada5hi/locter/commit/f6091fa9a1c4882c66af751585ef19ae4d79bfc4))

# [0.5.0](https://github.com/tada5hi/locter/compare/v0.4.0...v0.5.0) (2022-11-29)


### Features

* enhance loader api + fix esm build ([253ea59](https://github.com/tada5hi/locter/commit/253ea59d7461dc2c8dd24e78f63be08a0bafaad2))

# [0.4.0](https://github.com/tada5hi/locter/compare/v0.3.2...v0.4.0) (2022-11-28)


### Features

* added esm modules support ([e201769](https://github.com/tada5hi/locter/commit/e2017690b4487f7821dacc0874b6fcc58ca518e7))

## [0.3.2](https://github.com/tada5hi/locter/compare/v0.3.1...v0.3.2) (2022-10-11)


### Bug Fixes

* export utils directory ([8dde358](https://github.com/tada5hi/locter/commit/8dde358192e47176674f34f435006b757f920380))

## [0.3.1](https://github.com/tada5hi/locter/compare/v0.3.0...v0.3.1) (2022-10-03)


### Bug Fixes

* add missing util function export ([7ee7de0](https://github.com/tada5hi/locter/commit/7ee7de093e9fd1f933091912045415fa88ffdd44))

# [0.3.0](https://github.com/tada5hi/locter/compare/v0.2.2...v0.3.0) (2022-10-03)


### Features

* add file-name extension helper ([ce1095f](https://github.com/tada5hi/locter/commit/ce1095f3dd4e6b19358bf59a6d9d3a56033505da))
