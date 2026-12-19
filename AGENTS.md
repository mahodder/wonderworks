# WonderWorks development

Design every update for gifted children aged 8–14. Make the first experiment work with sensible defaults, explain cause and effect through play, and keep deeper controls available under Advanced. Use plain language and give children a concrete thing to try when a machine stalls. Keep all features available across ages.

Apply shared gameplay features across Creative, Puzzle Workshop, Invention Challenges, Discovery Book, examples, saved machines and custom or imported puzzles. Check each applicable mode and cover differences with regression tests. Preserve mode-specific goals, rules and editing limits.

For scoped changes read docs/tasks.md, then the relevant guide sections, source and tests. For releases or changes spanning multiple systems read README.md, QA.md and all docs/*.md. Skip generated HTML, archives, dist, galleries and node_modules during routine source searches. Use docs/contributing.md for check commands.

Update affected guides whenever functionality changes. Keep Phase 1 playable, projects portable and local, and touch scale fixed. Use original assets. Keep simulation separate from editable state. Run npm test and npm run build, check single-file launch and offline reload. Test tablets in portrait and landscape, Chromebooks and PCs. Skip phones and phone-sized emulation. Preserve existing saves and document migrations.

## GitHub

After completing and checking each requested change in this checkout, commit only the files and edits for that change and push to `origin` (`mahodder/wonderworks`) on `main` unless the user specifies another branch. Verify the commit on GitHub. Leave unrelated work untouched, never force-push and report any push failure.

## Advanced release

Preserve the wonderworks.v1 default profile and stable part keys. Keep graph endpoints consistent through subset(), including delete, clipboard, paused copies and reusable components. Re-run tests/advanced.ts through npm test, the browser and Safari scripts, and the large-scene benchmark when rendering changes. Keep the documented import limits and all ten workshop backgrounds in both distributions.
