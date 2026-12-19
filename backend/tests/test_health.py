from fastapi.testclient import TestClient

from app.main import app


def test_health():
    assert TestClient(app).get("/api/health").json() == {"status": "ok"}


def test_today_comes_from_the_clock(client):
    assert client.get("/api/today").json() == {"today": "2026-12-17"}
