When parsing LLM JSON responses
- Rule 1: Always use a robust regex to extract the JSON part from potential markdown wrapper (e.g., `content.replace(/^[\s\S]*?(\[|\{)/, '$1').replace(/(\]|\})[\s\S]*?$/, '$1')`).
- Rule 2: Support multiple root keys for scene arrays (e.g., `scenes`, `items`, `list`).
- Rule 3: Implement field normalization to map variations like `shot_length` vs `duration` or `narration` vs `voiceover`.
- Rule 4: Always provide a fallback "Error Scene" instead of crashing the UI when parsing fails.
- Rule 5: Log the original LLM content on failure to help debugging.