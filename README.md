# Patchboard

When I switch between a laptop and lab VMs, a reminder like “update browser” leaves out an important detail. Which machine still needs the update? Patchboard pairs each security fix with a device and a priority so I can check what is still open, mark work resolved and reopen it if verification fails.

![Patchboard showing four open fixes, two high-priority fixes and one resolved fix](docs/dashboard.png)

[View the illustrated assessment report](Patchboard.pdf)

## Try it locally

Use Node.js 24 or 26, npm and a running MongoDB server. My Windows setup used Node.js 26.15.1. Open a terminal in the folder containing package.json.

```sh
npm ci
npm start
```

In Windows PowerShell, use `npm.cmd ci` and `npm.cmd start` if script execution is restricted. Open http://127.0.0.1:3000. The start script builds the React client with esbuild and starts Express. Restart it after changing the source.

The local default is `mongodb://127.0.0.1:27017`. An absent .env file is expected with this setup. For another MongoDB server, set MONGODB_URI in a local .env file. Keep credentials out of Git.

![Local server startup](docs/build.png)

## Walkthrough

1. Add “Enable firewall” for “Ubuntu VM” with High priority.
2. Search for “ubuntu” or “FIREWALL”. The view counts reflect matching records. High priority includes open fixes only.
3. Resolve the fix. Find it under Resolved and reopen it.
4. Clear the search and reload the page to check persistence.

## How it works

React in client/app.jsx keeps the issue list, active tab, search query and form feedback in memory. The browser filters the loaded records as I type. Express in server/api.js validates writes. The Node.js entry point in server/start.js connects to MongoDB and serves the frontend and API from the same address. The MongoDB driver stores records in the issues collection of the patchboard database.

| Request | Behaviour |
| --- | --- |
| GET /api/issues | Load records in descending ID order |
| POST /api/issues | Trim title and device, validate priority and create an open record |
| PATCH /api/issues/:id | Set done to true or false and return the updated record |

A fix can contain up to 100 characters and a device up to 40. Both must contain non-space text. Priority must be High, Medium or Low. Invalid inputs return HTTP 400. A valid ID with no matching record returns 404 on update.

## Testing and debugging

Run `npm test` with MongoDB running. The Node integration test uses a temporary collection in patchboard_test and removes it afterward. To use a separate test server, set TEST_URI in the terminal environment.

The existing integration test passed. It covers creating and retrieving issues, invalid inputs, missing IDs, resolving and reopening. It does not render React. I learned why this distinction matters when the API test passed but the browser showed a blank page. Chrome DevTools reported that error was undefined. I restored the missing React state for API errors and confirmed that the page loaded again.

For manual checks, follow the walkthrough and also try a spaces-only submission, an empty form and a search with no matches. Check that invalid submissions leave the record count unchanged and that a valid submission resets both counters.

![Passing integration test](docs/test.png)

## Development with Code0

I started with a ChatGPT Codex-assisted MERN project and used the Code0 VS Code extension for three changes.

| Activity | How Code0 helped | What I checked and changed | Outcome |
| --- | --- | --- | --- |
| Search | Code0 proposed MongoDB queries for each search. | I reviewed the existing full-list load and asked Code0 to filter those records in React. I checked the title and device comparisons in the code and saw the search field in the rebuilt app. | Search uses case-insensitive matching without a request per keystroke. |
| Form validation | Code0 added field errors and character counters. | I tried submitting an empty form and saw both required-field messages. I also corrected the missing API error state described above. | The page loads and shows separate feedback for Fix and Device. |
| Form layout | Code0 grouped the counters and errors with their inputs. | I compared the browser layout before and after. Priority and Add fix still sat too low, so I adjusted the grid alignment and counter styling manually. | The desktop form now fits on one row with counters below their inputs. |

### Screenshots from development

**Search.** Code0 proposed adding React state for the query.

![Search state](docs/search.png)

**Debugging.** The console identified the missing variable.

![React error](docs/console.png)

**Validation.** This earlier layout shows both required-field errors. The dashboard at the top shows the revised alignment.

![Inline feedback](docs/validation.png)

**Layout and build.** Code0 reported its CSS changes and checks.

![Code0 summary](docs/code0.png)

<details>
<summary>Local build and Git history</summary>

Initial startup

![First startup](docs/startup.png)

Files staged for the first commit

![Staged files](docs/staged.png)

First local commit

![Initial commit](docs/initial.png)

Documentation and CSS update

![Update](docs/update.png)

Push to GitHub

![Remote branch](docs/push.png)

![GitHub commit](docs/repo.png)

</details>

## Limits

Patchboard is a single-user local application without sign-in. It tracks work manually and cannot scan or patch devices. Loading all issues keeps search simple for a small list. Larger deployments would need pagination, server-side search and access controls.
