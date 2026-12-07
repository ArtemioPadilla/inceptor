# Design Companion

Use the companion during a design round when seeing the options will help
someone make a decision. Discuss the product, scope and technical tradeoffs
in chat. Offer the companion before opening a session. If the user declines
or the local service is unreachable, provide the self-contained HTML
sketches and collect feedback in chat.

## Run a comparison

1. Save self-contained HTML sketches under `docs/design/sketches/<topic>/`.
   For a composition comparison, hold the content and design DNA fixed.
   Use real labels and examples, and show the states that affect the decision.
2. Start the companion in a foreground terminal with
   `npm run design:companion -- start`. Keep the process running and retain
   the session ID. Give the user the complete private local URL printed by
   the command when they request the preview.
3. In a second terminal publish a JSON manifest with
   `npm run design:companion -- publish --session ID --screen PATH`.
   The browser updates within two seconds. Paths in `file` are relative to
   the manifest and must resolve under the sketch directory.

   ```json
   {
     "id": "gallery-composition",
     "question": "How should visitors find and inspect a component?",
     "options": [
       {
         "id": "demo-first",
         "title": "Browse live demos",
         "file": "demo-first.html"
       },
       {
         "id": "catalog",
         "title": "Search the catalog",
         "file": "search-first.html"
       }
     ]
   }
   ```

4. Use `npm run design:companion -- events --session ID` to read preferences.
   Match the screen ID and revision printed by publish. A preference informs
   the conversation. Use the user's explanation to resolve conflicting
   feedback and write the decision into the existing design spec.
5. Publish an informational screen with an empty `options` array when moving
   on to discussion. The session closes on Ctrl+C or after 60 minutes
   without a publication or selection. Session files are ignored by Git.
   Keep the sketches used in the decision with the spec.

The local server uses an ephemeral loopback port and a per-session access
key. Sketches are displayed in sandboxed frames with inline styles and
embedded image or font data. Use native HTML controls such as `details` to
show interactions in a sketch.

## References

The optional offer, screen comparison and event workflow draw on
[Superpowers Brainstorming](https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md)
and its [Visual Companion guide](https://github.com/obra/superpowers/blob/main/skills/brainstorming/visual-companion.md).
