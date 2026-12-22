import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { getModels, predict } from "./api.js";
import { Research, FerTech, Solutions } from "./Pages.jsx";

const wave = (a, o, p) => {
  let d = `M0 ${o}`;
  for (let x = 0; x <= 1600; x += 40)
    d += ` L${x} ${o + a * Math.sin(x / 160 + p)}`;
  return d;
};
function Waves() {
  return (
    <svg
      className="fixed inset-0 -z-10 h-full w-full opacity-40"
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
    >
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <motion.path
          key={i}
          d={wave(40 + i * 8, 250 + i * 70, i)}
          fill="none"
          stroke={i % 2 ? "#f59a3c" : "#b8501c"}
          strokeWidth="1"
          opacity={0.25 + i * 0.07}
          animate={{ x: [0, -60, 0], y: [0, 14, 0] }}
          transition={{
            duration: 9 + i * 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </svg>
  );
}
function Nav({ go }) {
  const links = [
    ["Home", "home"],
    ["Solutions", "solutions"],
    ["FER Tech", "tech"],
    ["Research", "research"],
  ];
  return (
    <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-3 px-6 py-5">
      <button
        onClick={() => go("home")}
        className="font-semibold tracking-wide"
      >
        FaceBox <span className="text-amb">•</span> FER.ai
      </button>
      <div className="mono order-last flex w-full justify-between text-xs uppercase md:order-0 md:w-auto md:gap-8">
        {links.map(([label, page]) => (
          <button
            key={page}
            onClick={() => go(page)}
            className="uppercase hover:text-amb"
          >
            {label}
          </button>
        ))}
      </div>
      <button
        onClick={() => go("roles")}
        className="border-b border-amb pb-0.5 text-sm hover:text-amb"
      >
        Launch App ↗
      </button>
    </nav>
  );
}

function Hud() {
  const mx = useMotionValue(0),
    my = useMotionValue(0);
  const x = useSpring(useTransform(mx, [-1, 1], [-18, 18]), { stiffness: 80 }),
    y = useSpring(useTransform(my, [-1, 1], [-18, 18]), { stiffness: 80 });
  const rings = [1, 0.78, 0.56, 0.34];
  const tag = "mono absolute text-[10px] border-l border-amb/60 pl-2";
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-md"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
    >
      <motion.svg
        style={{ x, y }}
        viewBox="-200 -200 400 400"
        className="h-full w-full"
        fill="none"
        stroke="#f5f5f5"
        strokeWidth=".6"
      >
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          stroke="#f59a3c"
        >
          <circle r="185" strokeDasharray="3 9" />
          <circle r="165" strokeDasharray="60 20" opacity=".5" />
        </motion.g>
        <path
          d="M-200 0H-120M120 0H200M0 -200V-120M0 120V200"
          stroke="#f59a3c"
          opacity=".5"
        />
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([a, b]) => (
          <path
            key={a + "" + b}
            d={`M${a * 150} ${b * 110}h${-a * 24}M${a * 150} ${b * 110}v${-b * 24}`.replace(
              "110",
              "150",
            )}
            stroke="#f59a3c"
            strokeWidth="2"
          />
        ))}
        <g filter="drop-shadow(0 0 4px #f59a3c)">
          {rings.map((s) => (
            <ellipse key={s} rx={80 * s} ry={105 * s} />
          ))}
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * 6.283;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 20}
                y1={Math.sin(a) * 26}
                x2={Math.cos(a) * 80}
                y2={Math.sin(a) * 105}
                opacity=".6"
              />
            );
          })}
          <ellipse cx="-30" cy="-25" rx="16" ry="7" stroke="#f59a3c" />
          <ellipse cx="30" cy="-25" rx="16" ry="7" stroke="#f59a3c" />
          <path d="M-30 50Q0 72 30 50Q0 58 -30 50" stroke="#f59a3c" />
          <path d="M0 -15L-8 32H8Z" opacity=".8" />
        </g>
      </motion.svg>
      <span className={tag + " left-0 top-8"}>EMOTION</span>
      <span className={tag + " right-0 top-16"}>FER-NET</span>
      <span className={tag + " left-2 bottom-16"}>68 PTS</span>
      <span className={tag + " right-0 bottom-8"}>CONFIDENCE</span>
    </div>
  );
}

function Landing({ go }) {
  return (
    <section className="flex h-[calc(100vh-76px)] min-h-140 flex-col">
      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="mono mb-5 text-xs uppercase text-amb">
            Real-time emotion intelligence
          </p>
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            Facial Expression Recognition for human-centered systems
          </h1>
          <button
            onClick={() => go("roles")}
            className="mt-8 rounded-full bg-amb px-7 py-3 font-semibold text-ink hover:brightness-110"
          >
            Launch App ↗
          </button>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
        >
          <Hud />
        </motion.div>
      </div>
      <div className="mx-auto flex w-full max-w-7xl items-end justify-between px-6 pb-6">
        <p className="mono max-w-xs text-xs">
          Landmark geometry, Delaunay triangulation and classical machine
          learning.
          <br />
          Built on a reproducible research pipeline.
        </p>
        <a
          href="https://github.com/Jaweria-Tahir/facial-landmark-based-emotion-recognition"
          target="_blank"
          rel="noreferrer"
          className="mono text-xs hover:text-bone"
        >
          GitHub
        </a>
      </div>
    </section>
  );
}

function Roles({ go }) {
  const R = [
    [
      "user",
      "Normal User",
      "Upload or capture a photo. The best validated model is chosen for you.",
    ],
    [
      "developer",
      "Developer",
      "Choose the classifier and split, and inspect every pipeline stage.",
    ],
  ];
  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <h2 className="mb-10 text-center text-3xl font-bold">Choose your role</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {R.map(([k, t, d], i) => (
          <motion.button
            key={k}
            onClick={() => go(k)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12 }}
            whileHover={{ y: -6 }}
            className="glass p-8 text-left"
          >
            <p className="mono mb-3 text-xs text-amb">0{i + 1}</p>
            <h3 className="mb-2 text-xl font-semibold">{t}</h3>
            <p className="text-sm text-bone/70">{d}</p>
          </motion.button>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  ["Upload / Capture", null, "Image received in the browser."],
  ["Preprocessing", "image_decoding", "Decode and convert to grayscale."],
  ["Haar Cascade", "face_detection", "Viola-Jones finds the face box."],
  ["Dlib 68 Landmarks", "landmark_detection", "68 facial points located."],
  ["GPA", "gpa_alignment", "Remove position, size and tilt."],
  ["Delaunay", "delaunay_triangulation", "Fixed triangle mesh built."],
  [
    "Feature Extraction",
    "feature_extraction",
    "Triangle coordinates as features.",
  ],
  ["Scaling / PCA", "scaling_pca", "Only if the model uses it."],
  ["Classification", "classification", "Model predicts the expression."],
  ["Final Emotion", null, "Result revealed."],
];
const GROUPS = [
  [0, 16],
  [17, 21],
  [22, 26],
  [27, 30],
  [31, 35],
  [36, 41, 1],
  [42, 47, 1],
  [48, 59, 1],
  [60, 67, 1],
];

function Pipeline({ steps, shown, failed, compact }) {
  return (
    <ol className={`grid gap-2 ${compact ? "sm:grid-cols-2" : ""}`}>
      {STEPS.map(([name, key, why], i) => {
        const raw = key ? steps?.[key] : null;
        const st =
          shown <= i
            ? shown === i && !failed
              ? "running"
              : "pending"
            : key
              ? raw === "pending"
                ? "pending"
                : raw || "completed"
              : "completed";
        const col = {
          completed: "bg-amb",
          failed: "bg-red-500",
          running: "bg-amb animate-pulse",
          not_applicable: "bg-bone/30",
          pending: "bg-bone/10",
        }[st];
        return (
          <li key={name} className="flex items-start gap-3 text-sm">
            <span
              className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${col}`}
            />
            <span>
              <span className={st === "pending" ? "text-bone/40" : ""}>
                {i + 1}. {name}
              </span>
              {st === "not_applicable" && (
                <span className="mono ml-2 text-[10px]">skipped</span>
              )}
              {!compact && (
                <span className="mono block text-[11px]">{why}</span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Mesh({ src, res, t }) {
  const ref = useRef();
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const { x, y, width: bw, height: bh } = res.face_box,
        p = 0.3 * Math.max(bw, bh);
      const sx = Math.max(0, x - p),
        sy = Math.max(0, y - p),
        sw = Math.min(img.width - sx, bw + 2 * p),
        sh = Math.min(img.height - sy, bh + 2 * p);
      const c = ref.current,
        W = (c.width = 480),
        H = (c.height = Math.round((480 * sh) / sw)),
        g = c.getContext("2d");
      const P = res.landmarks.map(([a, b]) => [
        ((a - sx) / sw) * W,
        ((b - sy) / sh) * H,
      ]);
      g.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      g.fillStyle = "rgba(5,2,2,.55)";
      g.fillRect(0, 0, W, H);
      g.shadowColor = "#f59a3c";
      g.shadowBlur = 8;
      g.lineWidth = 1;
      const nT = Math.floor(
        Math.max(0, (t - 0.45) / 0.45) * res.triangles.length,
      );
      g.strokeStyle = "rgba(245,154,60,.55)";
      res.triangles
        .slice(0, Math.min(nT, res.triangles.length))
        .forEach((tr) => {
          g.beginPath();
          tr.forEach((i, k) => (k ? g.lineTo(...P[i]) : g.moveTo(...P[i])));
          g.closePath();
          g.stroke();
        });
      g.strokeStyle = "#f5f5f5";
      g.lineWidth = 1.5;
      if (t > 0.25)
        GROUPS.forEach(([a, b, cl]) => {
          g.globalAlpha = Math.min(1, (t - 0.25) * 4);
          g.beginPath();
          for (let i = a; i <= b; i++)
            i === a ? g.moveTo(...P[i]) : g.lineTo(...P[i]);
          cl && g.closePath();
          g.stroke();
        });
      g.globalAlpha = 1;
      g.fillStyle = "#f59a3c";
      for (let i = 0; i < Math.floor(Math.min(1, t / 0.3) * 68); i++) {
        g.beginPath();
        g.arc(...P[i], 2.4, 0, 7);
        g.fill();
      }
    };
    img.src = src;
  }, [src, res, t]);
  return <canvas ref={ref} className="w-full rounded-xl" />;
}

function Camera({ onShot, onClose }) {
  const v = useRef(),
    [err, setErr] = useState("");
  useEffect(() => {
    let s;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user" } })
      .then((m) => {
        s = m;
        v.current.srcObject = m;
      })
      .catch(() => setErr("Camera unavailable or permission denied."));
    return () => s?.getTracks().forEach((t) => t.stop());
  }, []);
  const snap = () => {
    const c = document.createElement("canvas");
    c.width = v.current.videoWidth;
    c.height = v.current.videoHeight;
    c.getContext("2d").drawImage(v.current, 0, 0);
    c.toBlob(
      (b) => onShot(new File([b], "capture.jpg", { type: "image/jpeg" })),
      "image/jpeg",
      0.92,
    );
  };
  return (
    <div>
      {err ? (
        <p className="text-sm text-red-400">{err}</p>
      ) : (
        <video
          ref={v}
          autoPlay
          playsInline
          muted
          className="w-full -scale-x-100 rounded-xl"
        />
      )}
      <div className="mt-3 flex gap-3">
        <button
          disabled={!!err}
          onClick={snap}
          className="rounded-full bg-amb px-5 py-2 text-sm font-semibold text-ink disabled:opacity-40"
        >
          Capture
        </button>
        <button onClick={onClose} className="text-sm underline">
          Cancel
        </button>
      </div>
    </div>
  );
}

const CLS = [
  ["knn", "KNN"],
  ["decision_tree", "Decision Tree"],
  ["svm", "SVM"],
  ["random_forest", "Random Forest"],
  ["naive_bayes", "Naive Bayes"],
  ["qda", "QDA"],
];
const Seg = ({ opts, v, set }) => (
  <div className="flex flex-wrap gap-2">
    {opts.map(([k, l]) => (
      <button
        key={k}
        onClick={() => set(k)}
        className={`rounded-full border px-4 py-1.5 text-sm ${v === k ? "border-amb bg-amb text-ink" : "border-bone/20 hover:border-amb"}`}
      >
        {l}
      </button>
    ))}
  </div>
);

function Predict({ mode, go }) {
  const dev = mode === "developer";
  const [file, setFile] = useState(),
    [src, setSrc] = useState(),
    [cam, setCam] = useState(false);
  const [cls, setCls] = useState("svm"),
    [split, setSplit] = useState("subject"),
    [info, setInfo] = useState({});
  const [busy, setBusy] = useState(false),
    [res, setRes] = useState(),
    [err, setErr] = useState(),
    [t, setT] = useState(0);
  useEffect(() => {
    dev &&
      getModels()
        .then((j) =>
          setInfo(
            Object.fromEntries(
              j.models.map((m) => [m.classifier + m.split, m]),
            ),
          ),
        )
        .catch(() => {});
  }, [dev]);
  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setSrc(u);
    setRes();
    setErr();
    setT(0);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  const run = async () => {
    setBusy(true);
    setRes();
    setErr();
    setT(0);
    try {
      setRes(await predict(file, mode, cls, split));
    } catch (e) {
      setErr(e);
    }
    setBusy(false);
    const t0 = performance.now(),
      tick = (n) => {
        const k = Math.min(1, (n - t0) / 3200);
        setT(k);
        k < 1 && requestAnimationFrame(tick);
      };
    requestAnimationFrame(tick);
  };
  const out = res || err,
    steps = out?.steps,
    shown = out ? Math.floor(t * 9) + 1 : busy ? 1 : file ? 1 : 0,
    done = out && t >= 1;
  const m = res?.model,
    sel = info[cls + split];
  return (
    <section className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          {dev ? "Developer Dashboard" : "Emotion Prediction"}
        </h2>
        <button onClick={() => go("roles")} className="mono text-xs underline">
          Change role
        </button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <div className="space-y-6">
          <div className="glass p-5">
            {cam ? (
              <Camera
                onShot={(f) => {
                  setFile(f);
                  setCam(false);
                }}
                onClose={() => setCam(false)}
              />
            ) : (
              <>
                {src ? (
                  <img
                    src={src}
                    alt="input"
                    className="mb-4 max-h-72 w-full rounded-xl object-contain"
                  />
                ) : (
                  <p className="mono mb-4 py-12 text-center text-xs">
                    NO IMAGE SELECTED
                  </p>
                )}
                <div className="flex gap-3">
                  <label className="cursor-pointer rounded-full border border-amb px-4 py-2 text-sm hover:bg-amb hover:text-ink">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        e.target.files[0] && setFile(e.target.files[0])
                      }
                    />
                  </label>
                  <button
                    onClick={() => setCam(true)}
                    className="rounded-full border border-amb px-4 py-2 text-sm hover:bg-amb hover:text-ink"
                  >
                    Use camera
                  </button>
                </div>
              </>
            )}
          </div>
          {dev && (
            <div className="glass space-y-4 p-5">
              <div>
                <p className="mono mb-2 text-xs">SPLIT</p>
                <Seg
                  opts={[
                    ["subject", "Subject-Based"],
                    ["random", "Random"],
                  ]}
                  v={split}
                  set={setSplit}
                />
              </div>
              <div>
                <p className="mono mb-2 text-xs">CLASSIFIER</p>
                <Seg opts={CLS} v={cls} set={setCls} />
              </div>
              {sel && (
                <p className="mono text-[11px]">
                  {sel.available
                    ? `${sel.dataset} · ${sel.test_accuracy}% test accuracy`
                    : "Model not available"}
                </p>
              )}
            </div>
          )}
          <button
            disabled={!file || busy}
            onClick={run}
            className="w-full rounded-full bg-amb py-3 font-semibold text-ink hover:brightness-110 disabled:opacity-40"
          >
            {busy ? "Processing…" : "Predict"}
          </button>
        </div>
        <div className="space-y-6">
          {err && done && (
            <div className="glass border-red-500/50 p-5">
              <p className="font-semibold text-red-400">{err.message}</p>
              {err.failed_step && (
                <p className="mono mt-1 text-xs">
                  Failed at: {err.failed_step}
                </p>
              )}
            </div>
          )}
          {res && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="glass p-3">
                <p className="mono mb-2 text-[11px]">
                  ORIGINAL · DETECTED FACE
                </p>
                <div className="relative">
                  <img src={src} alt="original" className="w-full rounded-xl" />
                  <svg
                    viewBox={`0 0 ${res.image_size.width} ${res.image_size.height}`}
                    className="absolute inset-0 h-full w-full"
                  >
                    <motion.rect
                      {...res.face_box}
                      fill="none"
                      stroke="#f59a3c"
                      strokeWidth={Math.max(2, res.image_size.width / 200)}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.8 }}
                    />
                  </svg>
                </div>
                {res.faces_detected > 1 && (
                  <p className="mono mt-2 text-[11px]">
                    {res.faces_detected} candidates found; highest-scoring one
                    used.
                  </p>
                )}
              </div>
              <div className="glass p-3">
                <p className="mono mb-2 text-[11px]">
                  68 LANDMARKS · {res.triangles.length} TRIANGLES
                </p>
                <Mesh src={src} res={res} t={t} />
              </div>
            </div>
          )}
          {res && done && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass p-6"
            >
              <p className="mono text-xs">PREDICTED EXPRESSION</p>
              <p className="my-2 text-5xl font-bold uppercase text-amb">
                {res.expression}
              </p>
              {/* {res.confidence != null ? (
                <>
                  <div className="h-2 overflow-hidden rounded-full bg-bone/10">
                    <motion.div
                      className="h-full bg-amb"
                      initial={{ width: 0 }}
                      animate={{ width: `${res.confidence * 100}%` }}
                    />
                  </div>
                  <p className="mono mt-1 text-xs">
                    Confidence {(res.confidence * 100).toFixed(1)}%
                    (uncalibrated)
                  </p>
                </>
              ) : (
                <p className="mono text-xs"></p>
              // )} */}
              {!dev && (
                <p className="mt-4 rounded-lg border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-200">
                  Heads up: this model was trained on {m.dataset}
                  {m.dataset === "KDEF"
                    ? ", studio photos with the same lighting and pose"
                    : " images"}
                  , so ordinary photos are harder and answers may be less
                  accurate.
                </p>
              )}
              {dev && (
                <dl className="mono mt-5 grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
                  <dt>Classifier</dt>
                  <dd>{m.classifier}</dd>
                  <dt>Split</dt>
                  <dd>{m.split}</dd>
                  <dt>Trained on</dt>
                  <dd>{m.dataset}</dd>
                  <dt>Test accuracy</dt>
                  <dd>{m.test_accuracy}%</dd>
                  <dt>Transforms</dt>
                  <dd>{res.transforms.join(" + ") || "none"}</dd>
                  <dt>Classes</dt>
                  <dd>{m.classes.join(", ")}</dd>
                </dl>
              )}
            </motion.div>
          )}
          {(file || out) && (
            <div className="glass p-5">
              <p className="mono mb-3 text-xs">PIPELINE</p>
              <Pipeline
                steps={steps}
                shown={done ? 10 : shown}
                failed={!!err}
                compact={!dev}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [page, go] = useState("home");
  return (
    <>
      <Waves />
      <Nav go={go} />
      {page === "home" && <Landing go={go} />}
      {page === "roles" && <Roles go={go} />}
      {page === "solutions" && <Solutions key={page} go={go} hud={<Hud />} />}
      {page === "tech" && <FerTech key={page} hud={<Hud />} />}
      {page === "research" && <Research key={page} hud={<Hud />} />}
      {(page === "developer" || page === "user") && (
        <Predict key={page} mode={page} go={go} />
      )}
    </>
  );
}
