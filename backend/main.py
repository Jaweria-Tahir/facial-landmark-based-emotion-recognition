from typing import Literal
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from predict import Predictor
from preprocessing import PipelineError
import os

Classifier = Literal["knn", "decision_tree", "svm", "random_forest", "naive_bayes", "qda"]
Split = Literal["subject", "random"]
MAX_BYTES = 10 * 1024 * 1024

app = FastAPI(title="FaceBox • FER.ai API")
ALLOWED_ORIGINS=https://facial-landmark-based-emotion-recog-sand.vercel.app
app.add_middleware(CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173").split(","),
    allow_methods=["GET", "POST"], allow_headers=["*"])

predictor = Predictor()


def run(upload, classifier, split):
    data = upload.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Image is larger than 10 MB.")
    try:
        return predictor.predict(data, classifier, split)
    except PipelineError as e:
        code = 400 if e.step == "image_decoding" else 422
        raise HTTPException(code, {"message": str(e), "failed_step": e.step, "steps": e.steps})
    except RuntimeError as e:
        raise HTTPException(503, str(e))


@app.get("/health")
def health():
    return {"status": "degraded" if predictor.problems else "ok",
            "models_loaded": len(predictor.bundles), "problems": predictor.problems}


@app.get("/models")
def models():
    return {"user_default": predictor.registry["user_default"],
            "models": [predictor.info(m["classifier"], m["split"]) for m in predictor.registry["models"]]}


@app.post("/predict/developer")
def developer(image: UploadFile = File(...), classifier: Classifier = Form(...), split: Split = Form(...)):
    return run(image, classifier, split)


@app.post("/predict/user")
def user(image: UploadFile = File(...)):
    return run(image, **predictor.registry["user_default"])
