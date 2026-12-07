# Token Action HUD — Black Flag Next

Installable distribution for the **Black Flag Roleplaying / Tales of the Valiant** system adapter for Token Action HUD Core.

This public repository contains only the files required to run the module and build its installation ZIP. Development history, internal documentation, and tests remain in a separate private repository.

## Foundry installation

After the first release is published, in **Foundry Setup → Add-on Modules → Install Module → Manifest URL**, paste:

```text
https://raw.githubusercontent.com/ghost00-Ricgames/tah-black-flag-next-release/main/module.json
```

Requires Foundry VTT v14, Black Flag 3.0.079 or newer compatible version, Token Action HUD Core 2.1.2 or newer compatible version, and socketlib (required by Core).

The adapter was tested in Foundry 14.370 and statically audited for 14.371. Live validation on 14.371 is pending.

**Known upstream issue:** Token Action HUD Core 2.1.2 occasionally loses drag-and-drop category event listeners after HUD re-renders.

## Releases

Download `tah-black-flag-next.zip` from GitHub Releases, or install via the manifest URL once a release has been published. The ZIP contains the Foundry module under the exact `tah-black-flag-next/` directory.

## Licensing

This adapter's code is distributed under the MIT license. Product and system names belong to their respective owners. No licensed game-book contents are bundled.
