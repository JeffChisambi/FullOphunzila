---
name: Standalone Expo artifact setup
description: Constraints discovered when adding an Expo artifact without migrating the imported repository to a workspace.
---

When an Expo artifact is added to an imported repository that was not migrated
to a workspace, keep its dependency graph self-contained. Remove generated
workspace catalog references and unused shared-package references, and avoid
enabling the React Compiler unless the artifact's React version exposes
`react/compiler-runtime`.

**Why:** The imported repository did not contain the generated workspace
catalogs or shared API package, and the default Expo compiler setting caused a
web bundle failure with the available React dependency.

**How to apply:** Before installing or starting a standalone Expo artifact,
check its package manifest, TypeScript project references, and Expo compiler
settings for assumptions about a parent workspace. Keep only dependencies the
artifact actually uses, then run typecheck and the Expo web preview.