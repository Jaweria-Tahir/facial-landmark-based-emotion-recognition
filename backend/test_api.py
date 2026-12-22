"""python test_api.py <face image> [extracted_landmarks.pkl]"""
import sys
import numpy as np
import pandas as pd
from fastapi.testclient import TestClient
from sklearn.model_selection import train_test_split
from main import app, predictor
from preprocessing import align, features

c = TestClient(app)
face = open(sys.argv[1], "rb").read()
h = c.get("/health").json()
assert h["status"] == "ok" and h["models_loaded"] == 12, h
assert len(c.get("/models").json()["models"]) == 12

def post(path, data=face, **form):
    return c.post(path, files={"image": ("a.png", data)}, data=form)

for classifier, split in predictor.bundles:
    r = post("/predict/developer", classifier=classifier, split=split)
    assert r.status_code == 200, r.text
    j = r.json()
    assert len(j["landmarks"]) == 68 and len(j["triangles"]) == 111
    assert (j["confidence"] is None) == (classifier == "svm")
    print(f"{classifier:14}{split:8}{j['expression']:9}{j['confidence']}")
u = post("/predict/user")
assert u.status_code == 200
print("user:", u.json()["expression"], u.json()["face_box"])

import cv2  # type: ignore[import-not-found]
blank = cv2.imencode(".png", np.zeros((200, 200), np.uint8))[1].tobytes()
assert post("/predict/user", blank).status_code == 422
assert post("/predict/user", b"not an image").status_code == 400
assert post("/predict/developer", classifier="cnn", split="random").status_code == 422
print("API checks passed")

if len(sys.argv) > 2:  # parity: inference code must reproduce each model's test accuracy
    df = pd.read_pickle(sys.argv[2])
    stem = df.image_path.str.replace("\\", "/").str.split("/").str[-1].str.split(".").str[0].str.upper()
    df = df[(df.dataset != "KDEF") | stem.str.fullmatch(r"A[FM]\d\d[A-Z]{2}S")].copy()
    k = df.dataset == "KDEF"
    df.loc[k, "subject_id"] = df.loc[k, "subject_id"].str[-3:]
    for (classifier, split), b in predictor.bundles.items():
        d = df[df.dataset == b["dataset"]]
        if split == "subject":
            _, ids = train_test_split(d.subject_id.unique(), test_size=0.2, random_state=42)
            test = d[d.subject_id.isin(ids)]
        else:
            _, test = train_test_split(d, test_size=0.2, random_state=42, stratify=d.emotion)
        x = np.vstack([features(align(p, b["mean_shape"]), b["triangles"]) for p in test.landmarks])
        m = b["model"]
        if hasattr(m, "feature_names_in_"):
            x = pd.DataFrame(x, columns=m.feature_names_in_)
        acc = round(float((m.predict(x) == test.emotion.values).mean()) * 100, 2)
        assert acc == b["test_accuracy"], (classifier, split, acc)
    print("Parity passed for 12 models")
