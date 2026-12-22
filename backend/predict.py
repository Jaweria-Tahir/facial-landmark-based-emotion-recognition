"""Model registry and prediction. Models are only loaded, never fitted."""
import json
import warnings
from pathlib import Path
import joblib
import pandas as pd
import sklearn
from sklearn.exceptions import InconsistentVersionWarning
from preprocessing import FaceProcessor, PipelineError, align, features

ROOT = Path(__file__).parent
STEPS = ["image_decoding", "face_detection", "landmark_detection", "gpa_alignment",
         "delaunay_triangulation", "feature_extraction", "scaling_pca", "classification"]
warnings.simplefilter("error", InconsistentVersionWarning)


class Predictor:
    def __init__(self):
        self.registry = json.loads((ROOT / "artifacts" / "registry.json").read_text())
        self.bundles, self.problems, self.faces = {}, [], None
        try:
            self.faces = FaceProcessor()
        except Exception as e:
            self.problems.append(str(e))
        for m in self.registry["models"]:
            try:
                # only our own files in saved_models/ are unpickled, never uploads
                self.bundles[m["classifier"], m["split"]] = joblib.load(ROOT / "saved_models" / m["file"])
            except Exception as e:
                self.problems.append(f"{m['file']}: {type(e).__name__}: {e}")

    def info(self, classifier, split):
        entry = next(m for m in self.registry["models"]
                     if (m["classifier"], m["split"]) == (classifier, split))
        out = {k: v for k, v in entry.items() if k != "file"}
        bundle = self.bundles.get((classifier, split))
        out["available"] = bundle is not None
        if bundle:
            out.update(dataset=bundle["dataset"], test_accuracy=bundle["test_accuracy"],
                       classes=[str(c) for c in bundle["model"].classes_])
            out["is_best_reported"] = entry.get("better_reported") is None
        return out

    def predict(self, data, classifier, split):
        bundle = self.bundles.get((classifier, split))
        if bundle is None or self.faces is None:
            raise RuntimeError("; ".join(self.problems) or "Model unavailable.")
        status = dict.fromkeys(STEPS, "pending")
        step = STEPS[0]

        def done(name):
            nonlocal step
            status[name] = "completed"
            i = STEPS.index(name) + 1
            step = STEPS[min(i, len(STEPS) - 1)]

        try:
            gray = self.faces.decode(data); done("image_decoding")
            box, count = self.faces.detect(gray); done("face_detection")
            points = self.faces.landmarks(gray, box); done("landmark_detection")
            aligned = align(points, bundle["mean_shape"]); done("gpa_alignment")
            triangles = bundle["triangles"]; done("delaunay_triangulation")
            x = features(aligned, triangles); done("feature_extraction")
            model = bundle["model"]
            if hasattr(model, "feature_names_in_"):
                x = pd.DataFrame(x, columns=model.feature_names_in_)
            parts = [type(s).__name__ for _, s in getattr(model, "steps", [])[:-1]]
            status["scaling_pca"] = "completed" if parts else "not_applicable"
            step = "classification"
            label = str(model.predict(x)[0])
            confidence, scores = None, None
            if hasattr(model, "predict_proba"):
                scores = {str(c): float(p) for c, p in zip(model.classes_, model.predict_proba(x)[0])}
                confidence = scores[label]
            done("classification")
        except PipelineError as e:
            status[e.step] = "failed"
            e.steps = status
            raise

        return {
            "expression": label,
            "confidence": confidence,
            "confidence_type": None if confidence is None else "uncalibrated_predict_proba",
            "scores": scores,
            "face_box": dict(zip(("x", "y", "width", "height"), box)),
            "faces_detected": count,
            "image_size": {"width": gray.shape[1], "height": gray.shape[0]},
            "landmarks": points,
            "triangles": triangles.tolist(),
            "steps": status,
            "transforms": parts,
            "model": self.info(classifier, split),
        }
