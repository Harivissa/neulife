# NeuLife Anatomical Explorer and Pain Mapping

## Goal
Extend the existing Health Check body map without breaking its current marker, triage, reading, or safety behavior. Build the requested anatomy exploration and structured symptom capture using only licensed, traceable anatomy data.

## Implementation
1. **Verify anatomy assets and coverage.** Audit male and female atlas assets, hierarchy, selectable structures, model performance, and per-asset licence terms. Store optimized models as project assets with required attribution. Publish only source-backed structures; disclose missing structures per model rather than inventing geometry or implying equivalent coverage. Public atlas candidates have materially unequal coverage, so the interface must report actual availability. [Anatria3D atlas information](https://github.com/Nurkan1/Anatria-3D) [asset licence and coverage details](https://github.com/Nurkan1/Anatria-3D/blob/main/tools/anatria_mcp/README.md)
2. **Upgrade the current body-map area.** Add a lazy-loaded 3D anatomy viewer with rotation, front/back/left/right views, smooth zoom and pinch, selectable layers/systems, isolate/highlight, and supported cross-sections. Retain the current 2D map as a WebGL fallback and accessible selection surface. Add searchable, hierarchical region selection, keyboard/screen-reader controls, mobile input, and localized simple-language labels.
3. **Make each pain marker a complete independent entry.** Capture location, side, severity, type, duration, frequency, progression, spread, associated symptoms, and user-reported triggers. Support multiple entries, edit/delete, marker persistence across layer/model switches, and undo/redo. Keep all existing markers and body-view interactions working.
4. **Connect exact user input to existing triage.** Send the structured body-map dataset with current symptoms and readings to the existing triage function. Add input validation without changing Gemini integration, triage levels, thresholds, warning-sign handling, or safety language. Store the assessment in the existing user-owned assessment record; do not introduce a new table unless the current schema proves insufficient.
5. **Add education and report output.** Show source-backed structure names, common names, basic function, system, and related structures as educational content, separate from personal assessment. Replace the report download path with an actual PDF that includes only selected/consented fields, front/back marker summaries, labels, severities, symptoms, timestamp, and the existing triage result.
6. **Verify.** Test dataset validation, marker editing and model switching, triage payload/persistence, consent-based PDF contents, keyboard navigation, 2D fallback, loading/error states, and desktop/mobile rendering. Preserve authentication, RLS, existing Health Check layout and other app flows.

## Technical details
- Reuse the installed React 18, Three.js, React Three Fiber 8, and Drei 9 stack.
- Reuse the existing `assessments.input_data` JSON and row ownership policy; avoid schema changes unless inspection finds a required gap.
- Keep 3D assets and their licence/attribution metadata in project-managed asset storage. No generated anatomy or mislabeled structures.
- Use the existing 13-language system for every new control and provide a non-3D route for all body selection.
- The anatomy atlas is educational and for user-reported location mapping, not a diagnostic or clinically validated visualization.

## Scope boundary
This work does not include the separate premium-wide redesign or account chat-history feature already listed in the roadmap.