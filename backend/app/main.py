"""The FastAPI app."""

from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI

from app import clock, db, seed
from app.routes import activities, contacts, dashboard, deals, deletion, organizations, pipeline, search, counts


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create the tables, and fill a new database with the sample data."""
    if db.init_db():
        seed.run()
    yield


app = FastAPI(title="Accountable", lifespan=lifespan)


api = APIRouter(prefix="/api")
api.include_router(organizations.router)
api.include_router(pipeline.router)
api.include_router(search.router)
api.include_router(counts.router)
api.include_router(activities.router)
api.include_router(contacts.router)
api.include_router(dashboard.router)
api.include_router(deals.router)
api.include_router(deletion.router)


@api.get("/health")
def health() -> dict:
    return {"status": "ok"}


@api.get("/today")
def read_today() -> dict:
    """Today's date from the backend's clock, so the browser never guesses it (G6)."""
    return {"today": clock.today()}


app.include_router(api)
