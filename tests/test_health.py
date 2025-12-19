from fastapi.testclient import TestClient

import server


def test_health_uses_model_list(monkeypatch):
    called = {"count": 0}

    def fake_list():
        called["count"] += 1
        return {"models": [{"name": "llama3.1"}, {"name": "other"}]}

    monkeypatch.setattr(server.ollama, "list", fake_list)
    client = TestClient(server.app)
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["available"] is True
    assert called["count"] == 1


def test_reply_validates_context(monkeypatch):
    client = TestClient(server.app)
    resp = client.post("/reply", json={"context": "", "role": "neutral", "tone": "calm", "goal": "x"})
    assert resp.status_code == 422
