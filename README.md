# Facial Landmark-Based Emotion Recognition

## Abstract

This project recognizes emotions from face images. It is an approximate reproduction of Ayeche and Alti (2021). We find 68 face landmarks, build triangles between them, and get 888 features per image. We compare six classical machine learning models on JAFFE, CK+ and KDEF. We test in two ways: with new people (subject-based) and with a random image split. SVM gives the best overall result. A React web app with a Python backend is also included.

## Web Application

Try the live application: [Facial Landmark-Based Emotion Recognition](https://facial-landmark-based-emotion-recog-sand.vercel.app/)

The web application provides two modes:

- **User Mode:** A simple interface where users upload a face image and receive an emotion prediction using the default selected model.
- **Developer Mode:** Allows users to experiment with different classifiers and test their performance using both random and subject-based data splits.
  
The application makes it easy to explore the reproduced research pipeline and compare how different models and data-splitting strategies affect predictions.

## Research Paper

**Facial Expressions Recognition Based on Delaunay Triangulation of Landmark and Machine Learning**

- **Authors:** Ayeche, F. and Alti, A. (2021)
- **Journal:** Traitement du Signal, 38(6), 1575-1586
- **DOI:** [10.18280/ts.380602](https://doi.org/10.18280/ts.380602)
- **Idea:** Find face landmarks, connect them with Delaunay triangles, and use the triangle features to recognize emotions.
- **Classifiers:** KNN, Naive Bayes, Decision Tree, QDA, Random Forest and SVM.
- **Datasets:** CK+, KDEF, JAFFE and MUG. We use the first three.
- **Main focus:** The paper highlights its QDA approach. In our tests, SVM gave the best overall result.
  
## Key Results

| Item | Details |
|---|---|
| Best model overall | SVM |
| Best accuracy, new people | 85.94% (SVM, CK+) |
| Best accuracy, random split | 97.41% (Tuned SVM, CK+) |
| Datasets | JAFFE, CK+, KDEF |
| Features | Landmark triangles (888 per image) |
| Tuning | Cross-validation search (3 or 5 folds) |

## Model Ranking (Best to Worst)

Average accuracy over the three datasets. For each dataset we took the higher of default and tuned. This choice uses test scores, so the averages are a little optimistic.

| Rank | Subject-based (main) | Accuracy | Random split | Accuracy |
|---|---|---|---|---|
| 1 | SVM | 74.90 | SVM | 87.25 |
| 2 | Random Forest | 71.53 | Random Forest | 83.99 |
| 3 | Naive Bayes | 71.30 | KNN | 83.42 |
| 4 | Decision Tree | 59.18 | QDA | 76.32 |
| 5 | KNN | 55.14 | Decision Tree | 70.24 |
| 6 | QDA | 53.06 | Naive Bayes | 67.90 |

Random-split scores are mostly higher because the same person can be in training and testing.

## Why Two Splits?
 
The paper uses an 80% training and 20% testing split. It does not clearly say whether images are split at random or by person. We test both.
 
- **Random split:** images are mixed, so the same person can be in training and testing. The model may learn the person's face, so scores can look too high.
- **Subject-based split (added for a fair test):** people in testing are never seen in training. This is closer to real use.
 
| Dataset | Best with random split | Best with new people |
|---|---|---|
| JAFFE | 88.37 (Random Forest, tuned) | 60.47 (Random Forest + PCA) |
| CK+ | 97.41 (SVM, tuned) | 85.94 (SVM) |
| KDEF | 80.61 (SVM, tuned) | 80.61 (SVM, tuned) |
 
All values are accuracy (%). The best model is picked using test scores, so read them as slightly optimistic.
 
Precision, recall, F1-score and time for every run are in [`master_results.csv`](Reproduction/outputs/master_results.csv).
 

## Pipeline at a Glance

```text
Images (JAFFE, CK+, KDEF)
 -> 1. Labels and person IDs
 -> 2. Face detection (Viola-Jones)
 -> 3. 68 facial landmarks (Dlib)
 -> 4. Save extracted information
 -> 5. Train/test split (by person, and random)
 -> 6. GPA normalization
 -> 7. Delaunay triangulation
 -> 8. 888 features per image
 -> 9. Train six models
 -> 10. Tune (cross-validation, PCA)
 -> 11. Evaluate and save results
 -> 12. Compare with the paper
```

## Methodology

1. **Loading and labels:** read emotion and person ID from file and folder names.
2. **Face detection:** Viola-Jones with the OpenCV Haar cascade.
3. **Landmarks:** 68 points with Dlib.
4. **Data collection:** save dataset name, image path, emotion, person ID and landmarks in `extracted_landmarks.pkl`.
5. **Split:** 80/20 by person (different people in training and testing), and 80/20 random for comparison with the paper.
6. **GPA:** remove differences in position, size and rotation. The mean shape comes from training data only.
7. **Triangulation:** one fixed Delaunay mesh from the training mean shape (111 triangles).
8. **Features:** 3 corners and the centroid of each triangle (8 numbers), 888 in total. Saved as CSV files.
9. **Training:** KNN, Decision Tree, SVM, Random Forest, Gaussian Naive Bayes, QDA.
10. **Tuning:** grid or randomized search with 3 or 5 folds. PCA is tried for Random Forest, Naive Bayes and QDA.
11. **Evaluation:** accuracy, precision, recall, F1-score, training time, prediction time.
12. **Comparison:** our random-split, subject-based and tuned results are compared with the paper.

## Important Settings

- Random seed: 42 (splits, models, cross-validation).
- Main result: subject-based split, with no person in both training and testing.
- GPA and the triangle mesh come from training data only.
- Default models: KNN (k=5, scaled), Decision Tree (seed 42), linear SVM (C=1, scaled), Random Forest (seed 42), Gaussian Naive Bayes, QDA.

## Main Findings

- SVM is the most reliable model overall.
- Random-split scores are higher because the same person appears in training and testing. Subject-based scores are the honest ones.
- QDA is very weak with default settings. It improves a lot after tuning.

## Repository Structure

```text
facial-landmark-based-emotion-recognition/
├── Reproduction/
│   ├── Feature Extraction.ipynb
│   ├── extracted_landmarks.pkl
│   ├── notebooks/
│   │   ├── 1-KNN.ipynb
│   │   ├── 2-Decision_Tree.ipynb
│   │   ├── 3-SVM.ipynb
│   │   ├── 4_Random Forest.ipynb
│   │   ├── 5_Naive_Bayes.ipynb
│   │   └── 6_QDA.ipynb
│   └── outputs/          (feature CSVs and master_results.csv)
├── backend/              (API, saved models, landmark model files)
├── frontend/             (React web app)
├── README.md
└── Report.pdf
```

## How to Run

Install the libraries:

```bash
pip install numpy pandas scikit-learn joblib matplotlib seaborn scipy opencv-python dlib-bin jupyter
```

**Step 1: Feature extraction** (needed only to rebuild the features)

1. Put the datasets inside `Reproduction/` (see the table below).
2. Copy the two files from `backend/models/` into a new folder, `Reproduction/models/`.
3. In the notebook, make sure the code that saves the subject-based CSV files is not commented out.
4. Run `Feature Extraction.ipynb`.

The feature CSVs are already in `Reproduction/outputs/`, so you can go straight to Step 2.

**Step 2: Models**

Run the six notebooks in `Reproduction/notebooks/`, in any order. They train default and tuned models on the subject-based and random splits. Some also show a predicted test image as a demo.

## Dataset Access Instructions

The datasets are not shared in this repository.

### 1. CK+ (Extended Cohn-Kanade)

- **Source:** [Kaggle](https://www.kaggle.com/datasets/shuvoalok/ckdataset)
- **Steps:** Download → unzip into `Reproduction/datasets/CK+/`
- **Note:** Kaggle copy; it may differ from the original dataset and the paper.
- **Citation:** Lucey et al. (2010).

### 2. JAFFE

- **Source:** [Zenodo](https://zenodo.org/records/14974867)
- **Steps:** Download → unzip into `Reproduction/datasets/JAFFE/`
- **Total:** 213 images, 10 subjects, 7 expressions.
- **Citation:** Lyons et al. (1998).

### 3. KDEF

- **Source:** [Official KDEF](https://kdef.se)
- **Steps:** Request/download → unzip into `Reproduction/datasets/KDEF_and_AKDEF/KDEF/`
- **Used:** Frontal images (S suffix): 490 images, 70 subjects, 7 expressions.
- **License:** Research use only; no redistribution.
- **Citation:** Lundqvist et al. (1998).

### 4. MUG

- **Source:** MUG Database (Aristotle University of Thessaloniki).
- **Steps:** Request academic access. Not used in this project.
- **Status:** Pending.
- **Citation:** Aifanti et al. (2010).

## Differences From the Paper

- We use Dlib landmarks. The paper mentions AAM/ASM in its algorithm and Dlib in Section 5.1.
- We get 111 triangles. The paper says 109.
- Our CK+ copy has about 3 frames per sequence.
- Similarity metrics (MSE, PSNR and others) are not reproduced.

## References

- Ayeche, F. and Alti, A. (2021). Facial Expressions Recognition Based on Delaunay Triangulation of Landmark and Machine Learning. Traitement du Signal, 38(6), 1575-1586. https://doi.org/10.18280/ts.380602
- Lyons et al. (1998), JAFFE. Lucey et al. (2010), CK+. Lundqvist et al. (1998), KDEF. Aifanti et al. (2010), MUG.
- King (2009), Dlib. Viola and Jones (2001). Pedregosa et al. (2011), scikit-learn.
