import pytest
from fastapi.testclient import TestClient

from app import db
from app.main import app

TODAY = "2026-12-17"


@pytest.fixture(autouse=True)
def test_env(tmp_path, monkeypatch):
    """Every test gets its own empty database and a fixed today."""
    monkeypatch.setenv("ACCOUNTABLE_DB", str(tmp_path / "test.db"))
    monkeypatch.setenv("ACCOUNTABLE_TODAY", TODAY)
    db.init_db()


@pytest.fixture
def conn():
    with db.get_engine().connect() as c:
        yield c


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c
