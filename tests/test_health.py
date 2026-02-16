from fastapi.testclient import TestClient

import server


def test_health_reports_available_when_key_set(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    client = TestClient(server.app)
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["available"] is True
    assert data["model"] == "gemini-2.5-flash"


def test_health_reports_missing_key(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    client = TestClient(server.app)
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["available"] is False


def test_reply_validates_context(monkeypatch):
    client = TestClient(server.app)
    resp = client.post("/reply", json={"context": "", "role": "neutral", "tone": "calm", "goal": "x"})
    assert resp.status_code == 422

