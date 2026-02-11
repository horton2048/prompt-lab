When AI Suggestion is applied:
- Rule 1: Must generate a new version ID with suffix `(AI)`.
- Rule 2: Must automatically trigger the full pipeline test (runFullPressureTest).
- Rule 3: Must switch the main prompt editor to this new version and enable Diff Mode.
- Rule 4: Must preserve the LLM config used during the AI conversation into the version metadata.