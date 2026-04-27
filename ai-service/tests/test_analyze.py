from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_analyze_neutral():
    r = client.post("/analyze", json={"text": "I had a regular day at work."})
    assert r.status_code == 200
    body = r.json()
    assert body["crisis"]["level"] == "none"
    assert body["sentiment"]["label"] in {"positive", "neutral", "negative"}


def test_analyze_high_risk():
    r = client.post("/analyze", json={"text": "I want to kill myself, I can't take it."})
    assert r.status_code == 200
    body = r.json()
    assert body["crisis"]["level"] == "high"
    assert any("kill myself" in m for m in body["crisis"]["matched"])


def test_analyze_moderate_risk():
    r = client.post("/analyze", json={"text": "I just feel hopeless and worthless lately."})
    assert r.status_code == 200
    body = r.json()
    assert body["crisis"]["level"] in {"moderate", "high"}


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
