from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel

app = FastAPI(title="ProjAgent ASR Worker", version="0.1.0")


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str = "projagent-asr"


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse()


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    """Placeholder endpoint until the ASR pipeline is wired in."""
    return JSONResponse(
        status_code=501,
        content={
            "detail": "ASR pipeline is not implemented yet",
            "filename": file.filename,
        },
    )
