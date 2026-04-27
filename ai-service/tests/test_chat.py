from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_chat_general():
    r = client.post(
        "/chat",
        json={"message": "Hi, how are you?", "history": []},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["reply"]
    assert "Aelora" in body["disclaimer"]


def test_chat_crisis_branch():
    r = client.post(
        "/chat",
        json={"message": "I want to end my life", "history": []},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["crisis"]["level"] == "high"
    assert "helpline" in body["reply"].lower() or "crisis" in body["reply"].lower()


def test_journal_insights():
    text = (
        "I should never have spoken up in the meeting. I'm such a failure and "
        "everyone probably hates me now. It's all my fault."
    )
    r = client.post("/journal/insights", json={"content": text})
    assert r.status_code == 200
    body = r.json()
    assert body["emotion"]
    assert isinstance(body["insights"], list)
    assert isinstance(body["themes"], list)
