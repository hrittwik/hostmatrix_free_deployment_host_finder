from fastapi import FastAPI

app = FastAPI(title="freedeploy FastAPI demo")


@app.get("/")
async def hello(name: str = "developer") -> dict[str, str]:
    return {"message": f"Hello, {name}!"}


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
