# Studio

Plain HTML, CSS and JavaScript, no build step. The API serves it at http://localhost:8575 (start the API, open the address).

| File | Does |
|---|---|
| `index.html` | page shell |
| `css/studio.css` | styles; colours come from `GET /api/brand` (`backend/brand/brand.yaml`); the values in the CSS are fallbacks |
| `js/api.js` | every call to the backend (`/api/...`) |
| `js/markdown.js` | safe markdown rendering for plans, briefs and review sheets (escapes everything; offline) |
| `js/app.js` | routes `#/` runs, `#/new` new run, `#/run/<id>` run page, `#/run/<id>/files/<path>` files |

The run page follows the run live (server-sent events): a stage stepper, activity, model use and cost per stage.
At gate 1 it shows the module plan, each segment plan, the reconciliation, the briefs and the inputs, with Approve
or Send notes. At gate 2 it shows each video with its checks, an in-page player, provenance, script and agent
report, and notes per video. Unsent notes survive the live refreshes.

Demo data for working on it, offline:

```
.venv\Scripts\python tests/regression/seed_demo_runs.py %TEMP%\demo-runs
set PIPELINE_RUNS_DIR=%TEMP%\demo-runs
.venv\Scripts\python -m uvicorn backend.api.main:app --port 8575
```
