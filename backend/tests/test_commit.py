from fastapi.testclient import TestClient
from sqlalchemy import event

from app import db
from app.main import app


def test_a_change_is_committed_before_the_response_is_sent():
    order = []

    async def recording(scope, receive, send):
        async def record(message):
            if message["type"] == "http.response.start":
                order.append("response")
            await send(message)

        await app(scope, receive, record)

    event.listen(db.get_engine(), "commit", lambda _conn: order.append("commit"))
    TestClient(recording).post("/api/organizations", json={"name": "Acme"})

    assert order == ["commit", "response"]
