# Patchboard

A student managing several lab machines can lose track of which fixes are still open. Patchboard keeps one local checklist with device names, priorities and a way to reopen a fix if verification fails.

![Patchboard with sample lab devices](demo.png)

## Run locally

Use Node.js 24 with npm and a running MongoDB Community server (tested with MongoDB 7). From the project root run

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. The default database connection is mongodb://127.0.0.1:27017. For a different server, put MONGODB_URI in a local .env file. Keep credentials out of Git. Restart npm start after editing the client to rebuild it.

## Follow one fix through the code

1. React in client/app.jsx reads the form and sends JSON to POST /api/issues. The browser checks required fields and lengths.
2. Express in server/api.js trims text, enforces limits of 100 characters for the fix and 40 for the device, and checks the priority. It inserts only allowed fields and always starts the fix open.
3. server/start.js connects the MongoDB driver to patchboard.issues and serves the API and built client together. GET /api/issues loads saved records on refresh.
4. Resolve and Reopen call PATCH /api/issues/:id with a boolean done value. React uses the returned record to update the list and recalculate counts. High priority includes open records only.

## Verification

With local MongoDB running, run `npm test`. The Node integration test creates and drops a uniquely named collection in patchboard_test. Set TEST_URI in the shell for a separate test server. It checks trimmed input, invalid requests, unknown IDs, create, list, resolve and reopen.

For a browser check, add two fixes with different priorities. Filter by High priority, resolve the high item, then reopen it from Resolved. Refresh and verify both remain open. Try a spaces-only title and check that the count stays unchanged.

## Limitations

Single-user, localhost only. No authentication, scanning, automatic patch installation or multi-user sync. All records load together. A resolved status reflects the user's own verification.

## Code0 development log — pending

The starter was built with ChatGPT Codex. Complete the following work in VS Code using Code0 and replace these prompts with actual observations before submission. For each, describe Code0's suggestion, your independent check and the outcome, including any edits or rejected advice.

| Suggested activity | Independent check | Code0 help and final result |
|---|---|---|
| Add device search within each view | Search mixed-case names and clear the search | Pending |
| Add inline feedback for whitespace-only fields | Try spaces, correct the text and submit once | Pending |
| Extend API tests for title length | Verify 100 characters pass and 101 fail | Pending |
