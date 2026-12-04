# LinkedIn draft

Where can you deploy a small FastAPI app for free?

I built a tiny API with a greeting, a health check, and interactive docs, then ran it locally with Uvicorn. The first snag was finding a Python environment with the right dependencies, so I pinned the versions in the example.

I also put Render, Railway, Koyeb, and Cloud Run side by side. Two things stood out for hobby projects: the first request after idle time can be slow, and the app and its database can have completely different limits. Render’s free Postgres, for example, expires after 30 days.

The comparison covers sleep behavior, card requirements, database limits, and when billing can start. “Compare hosts for my app” opens the finder with FastAPI already selected.

https://hostmatrix.bunon.xyz/deploy/fastapi

What are you hosting your Python APIs on, and which free-tier limit did you hit first?
