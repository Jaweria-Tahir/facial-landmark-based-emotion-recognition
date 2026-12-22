import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const PAPER = "https://doi.org/10.18280/ts.380602";
const REPO =
  "https://github.com/Jaweria-Tahir/facial-landmark-based-emotion-recognition";

const btn =
  "rounded-full bg-amb px-7 py-3 font-semibold text-ink hover:brightness-110";
const ghost =
  "rounded-full border border-amb px-7 py-3 font-semibold hover:bg-amb hover:text-ink";

const Ext = ({ href, className, children }) => (
  <a href={href} target="_blank" rel="noreferrer" className={className}>
    {children}
  </a>
);

const Stats = ({ items }) => (
  <div className="grid grid-cols-3 gap-3">
    {items.map(([n, l]) => (
      <div key={l} className="rounded-xl border border-amb/30 p-3">
        <p className="text-2xl font-bold text-amb md:text-3xl">{n}</p>
        <p className="mono mt-1 text-[11px]">{l}</p>
      </div>
    ))}
  </div>
);

const List = ({ rows }) => (
  <ul>
    {rows.map(([a, b]) => (
      <li
        key={a}
        className="flex justify-between gap-4 border-b border-bone/10 py-2 text-sm"
      >
        <b>{a}</b>
        <span className="text-right text-bone/70">{b}</span>
      </li>
    ))}
  </ul>
);

function Screen({ label, title, intro, actions, tabs, hud, note }) {
  const [i, setI] = useState(0);
  return (
    <section className="flex min-h-[calc(100vh-76px)] flex-col">
      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-6 py-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="mono mb-5 text-xs uppercase text-amb">{label}</p>
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-lg text-bone/70">{intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </motion.div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-0 hidden items-center justify-center opacity-25 lg:flex">
            <div className="w-full max-w-lg">{hud}</div>
          </div>
          <div className="glass relative p-6">
            <div className="mb-5 flex flex-wrap gap-2">
              {tabs.map(([name], k) => (
                <button
                  key={name}
                  onClick={() => setI(k)}
                  className={`rounded-full border px-4 py-1.5 text-sm ${i === k ? "border-amb bg-amb text-ink" : "border-bone/20 hover:border-amb"}`}
                >
                  {name}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="min-h-80 space-y-4 leading-relaxed"
              >
                {tabs[i][1]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-4 px-6 pb-6">
        <p className="mono max-w-md text-xs">{note}</p>
        <Ext href={REPO} className="mono text-xs hover:text-bone">
          GitHub
        </Ext>
      </div>
    </section>
  );
}

export function Research({ hud }) {
  return (
    <Screen
      hud={hud}
      label="Our research"
      title="Can we get the same results as the paper?"
      intro="We rebuilt a published facial expression study by Ayeche and Alti (2021) to check whether its results repeat."
      note="By Jaweria Tahir and Sumiya Anjum. ML project, COMSATS Lahore. Instructor: Sir Qaiser Habib."
      actions={
        <>
          <Ext href={PAPER} className={btn}>
            Read the paper ↗
          </Ext>
          <Ext href={REPO} className={ghost}>
            See our code ↗
          </Ext>
        </>
      }
      tabs={[
        [
          "Data",
          <>
            <Stats
              items={[
                ["1,667", "images"],
                ["3", "datasets"],
                ["6", "classifiers"],
              ]}
            />
            <List
              rows={[
                ["JAFFE", "213 images, 10 people"],
                ["CK+ (Kaggle)", "964 images, 117 people"],
                ["KDEF", "490 images, 70 people"],
              ]}
            />
            <p className="text-sm">
              We left out MUG because access was still pending.
            </p>
          </>,
        ],
        [
          "Results",
          <>
            <p className="text-sm">
              Our best accuracy on people the model had never seen:
            </p>
            <Stats
              items={[
                ["60.47%", "JAFFE, RF + PCA"],
                ["85.94%", "CK+, SVM"],
                ["80.61%", "KDEF, SVM"],
              ]}
            />
            <p className="text-sm">
              With a random split, the same person can be in training and
              testing:
            </p>
            <List
              rows={[
                ["JAFFE", "88.37% (RF)"],
                ["CK+", "97.41% (SVM)"],
                ["KDEF", "80.61% (SVM)"],
              ]}
            />
          </>,
        ],
        [
          "Challenges",
          <>
            <p>
              QDA was a shock. On CK+ (random split) we first got only 24.87%,
              with 888 features and few images. PCA raised it to 93.26%. The
              paper reports 100%.
            </p>
            <p>
              Triangles also changed from face to face, so we fixed one mesh.
              Ours has 111; the paper says 109.
            </p>
          </>,
        ],
        [
          "Lessons",
          <>
            <p>
              SVM was the most reliable overall, though it did not win every
              test. Tuning sometimes made new-person results worse.
            </p>
            <p className="text-sm text-bone/70">
              This is an approximate reproduction. The paper gives no seed or
              settings. JAFFE's new-person test has only 2 people, and repeated
              CK+ frames can inflate random-split scores.
            </p>
          </>,
        ],
      ]}
    />
  );
}

export function FerTech({ hud }) {
  return (
    <Screen
      hud={hud}
      label="FER technology"
      title="How a face becomes an answer"
      intro="The classifiers never look at skin or colour. They only study the shape of the face."
      note="Landmark geometry, Delaunay triangulation and classical machine learning."
      actions={
        <Ext href={REPO} className={btn}>
          See the pipeline code ↗
        </Ext>
      }
      tabs={[
        [
          "Pipeline",
          <List
            rows={[
              ["1. Find the face", "Viola-Jones Haar cascade"],
              ["2. Mark 68 points", "Dlib landmarks"],
              ["3. Align", "GPA removes position, size, tilt"],
              ["4. Triangulate", "Fixed mesh, 111 triangles"],
              ["5. Make features", "111 × 8 = 888 numbers"],
              ["6. Classify", "Model picks the expression"],
            ]}
          />,
        ],
        [
          "Models",
          <List
            rows={[
              ["SVM", "Draws boundaries between classes"],
              ["KNN", "Votes among similar faces"],
              ["Random Forest", "Votes among many trees"],
              ["Decision Tree", "Asks yes/no questions"],
              ["Naive Bayes", "Probability, independent features"],
              ["QDA", "Models each class's spread"],
            ]}
          />,
        ],
      ]}
    />
  );
}

export function Solutions({ go, hud }) {
  return (
    <Screen
      hud={hud}
      label="Solutions"
      title="Read an expression from one photo"
      intro="Try it yourself, or look inside the pipeline step by step."
      note="A student research demo, not a tool for judging people."
      actions={
        <>
          <button className={btn} onClick={() => go("user")}>
            Try a photo ↗
          </button>
          <button className={ghost} onClick={() => go("developer")}>
            Developer view ↗
          </button>
        </>
      }
      tabs={[
        [
          "Photo tips",
          <List
            rows={[
              ["Angle", "Face the camera directly"],
              ["People", "One face in the frame"],
              ["Light", "Even, no strong shadows"],
              ["Face", "Keep hair and hands away"],
              ["Expression", "Make it clear"],
            ]}
          />,
        ],
        [
          "Limits",
          <>
            <p>
              It reads facial shape, not what someone actually feels. The models
              learned from small datasets, so everyday photos are harder.
            </p>
            <p>Don't use it for hiring, health or security decisions.</p>
          </>,
        ],
      ]}
    />
  );
}
