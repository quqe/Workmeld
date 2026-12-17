from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "projagent-asr"}


def test_transcribe_placeholder():
    response = client.post(
        "/transcribe",
        files={"file": ("meeting.wav", b"RIFF", "audio/wav")},
    )
    assert response.status_code == 501
    assert response.json()["filename"] == "meeting.wav"
