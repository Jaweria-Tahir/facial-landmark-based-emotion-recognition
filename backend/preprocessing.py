"""Inference preprocessing, same maths and settings as Feature_Extraction.ipynb."""
from pathlib import Path
import cv2
import dlib
import numpy as np

MODELS = Path(__file__).parent / "models"
MAX_SIDE = 800


class PipelineError(Exception):
    def __init__(self, step, message):
        super().__init__(message)
        self.step = step


class FaceProcessor:
    def __init__(self):
        cascade = MODELS / "haarcascade_frontalface_default.xml"
        dat = MODELS / "shape_predictor_68_face_landmarks.dat"
        missing = [p.name for p in (cascade, dat) if not p.is_file()]
        if missing:
            raise FileNotFoundError(f"Missing in models/: {', '.join(missing)}")
        self.cascade_path, self.predictor = str(cascade), dlib.shape_predictor(str(dat))

    def decode(self, data):
        image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR) if data else None
        if image is None:
            raise PipelineError("image_decoding", "The file is not a readable image.")
        return cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    def detect(self, gray):
        # Large photos give many false detections (e.g. on hair), so search on a smaller copy
        # (training images were at most ~760 px) and map the box back to the original size.
        scale = min(1.0, MAX_SIDE / max(gray.shape))
        small = cv2.resize(gray, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA) if scale < 1 else gray
        # a new classifier per call: CascadeClassifier is not safe to share between threads
        faces, _, scores = cv2.CascadeClassifier(self.cascade_path).detectMultiScale3(
            small, scaleFactor=1.05, minNeighbors=3, minSize=(30, 30), outputRejectLevels=True)
        if len(faces) == 0:
            raise PipelineError("face_detection", "No face was detected.")
        # same detector settings as training; keep the strong candidates, then take the biggest
        floor = scores.max() - 0.5 * abs(scores.max())
        strong = [f for f, sc in zip(faces, scores) if sc >= floor]
        box = max(strong, key=lambda f: f[2] * f[3])
        return [int(round(v / scale)) for v in box], len(faces)

    def landmarks(self, gray, box):
        x, y, w, h = box
        shape = self.predictor(gray, dlib.rectangle(x, y, x + w, y + h))
        return [(shape.part(i).x, shape.part(i).y) for i in range(68)]


def center_scale(shape):
    shape = np.array(shape, dtype=float)
    shape -= shape.mean(axis=0)
    norm = np.sqrt(np.sum(shape ** 2))
    if norm == 0:
        raise PipelineError("gpa_alignment", "Landmarks are degenerate.")
    return shape / norm


def align(points, mean_shape):
    shape = center_scale(points)
    u, _, vt = np.linalg.svd(shape.T @ mean_shape)
    rotation = u @ vt
    if np.linalg.det(rotation) < 0:
        u[:, -1] *= -1
        rotation = u @ vt
    return shape @ rotation


def features(aligned, triangles):
    """x, y of the 3 corners and the centroid of every triangle (111 x 8 = 888)."""
    return np.concatenate([
        np.concatenate([aligned[t].flatten(), aligned[t].mean(axis=0)]) for t in triangles
    ]).reshape(1, -1)
