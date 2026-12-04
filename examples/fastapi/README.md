# Deploy a small FastAPI app on Render

This sample returns a greeting at `/`, has a health check at `/health`, and exposes interactive API docs at `/docs`. It uses no database, so you can verify the web service separately from any database limits.

## Run locally

From this directory, install `requirements.txt` in a Python virtual environment, then start the app:

```sh
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Check `http://127.0.0.1:8000/?name=Dhaka`, `/health`, and `/docs`. The health check returns `{"status":"ok"}`.

## Deploy on Render

1. In Render, create a **Web Service** from the repository that contains this example.
2. Set **Root Directory** to `examples/fastapi`, choose the **Python** runtime, and select the **Free** instance.
3. Set the build command to `pip install -r requirements.txt` and the start command to `uvicorn main:app --host 0.0.0.0 --port $PORT`.
4. Set the health check path to `/health`. After the deploy finishes, check `/`, `/health`, and `/docs` on the public URL.
5. Leave the app idle for at least 15 minutes, then time the first and second requests. Record the region, the instance type, and the timings for the walkthrough.

The deployment binds to `0.0.0.0` and Render’s `PORT` so Render can reach it. The local command binds to loopback. If the build cannot find `requirements.txt`, check the service’s root directory. Render Free has an ephemeral filesystem. If you later add Postgres, review the separate 30-day expiry for a free Render database.

[Compare free FastAPI hosts](https://hostmatrix.bunon.xyz/deploy/fastapi) · [Render’s FastAPI guide](https://render.com/docs/deploy-fastapi)

## What I verified locally

The sample served a greeting for `?name=Dhaka`, a successful health check, Swagger UI, and an OpenAPI document over HTTP with Uvicorn. The default Python environment did not have the dependencies, so I used an existing virtual environment for the smoke test. The sample has a pinned requirements file for a fresh setup.

A public Render deploy and its cold-start measurements are pending. The sleep and billing figures in the comparison come from provider documentation.
