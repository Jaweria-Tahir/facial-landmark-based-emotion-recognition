[README.md](https://github.com/user-attachments/files/36714036/README.md)
# Facial Expression Recognition Using Machine Learning

Reproduction of a research paper on facial expression recognition using 68-point facial landmarks, Delaunay triangulation, and six classical machine learning classifiers. Evaluates model performance across four facial expression datasets and compares results with the original paper.

## About

We reproduce this paper:

Ayeche, F. and Alti, A. (2021). Facial Expressions Recognition Based on Delaunay
Triangulation of Landmark and Machine Learning. Traitement du Signal, 38(6), 1575-1586.
https://doi.org/10.18280/ts.380602

We test on JAFFE, CK+ and KDEF. MUG is not used (access still pending).
This is an approximate reproduction, not an exact one.

## Pipeline at a Glance

Images (JAFFE, CK+, KDEF)
-> 1. Labels and subject IDs from file names
-> 2. Face detection (Viola-Jones)
-> 3. 68 facial landmarks (Dlib)
-> 4. Table of all extracted info (saved)
-> 5. Train/test split (by subject, and random)
-> 6. GPA normalization (training data only)
-> 7. Delaunay triangulation (one fixed mesh)
-> 8. Feature vector (888 numbers per image)
-> 9. Train six classifiers (default)
-> 10. Tune (cross-validation search, PCA)
-> 11. Evaluate and save to master_results.csv
-> 12. Compare with the paper

## Full Pipeline, Step by Step

### Step 1: Dataset Loading and Labelling

Load JAFFE, CK+, and KDEF. Extract emotion labels and subject IDs from filenames or folder names.

### Step 2: Face Detection

Detect faces using the Viola-Jones algorithm with OpenCV Haar Cascade.

### Step 3: Landmark Detection

Extract 68 facial landmarks using Dlib. This differs slightly from the paper's described methodology.

### Step 4: Data Collection

Store dataset names, image paths, emotion labels, subject IDs, and landmarks in `outputs/extracted_landmarks.pkl`.

### Step 5: Train/Test Split

Apply an 80/20 split using two approaches:

- **Subject-based:** Different subjects in training and testing.
- **Random:** Random image split for comparison with the paper.

### Step 6: GPA Normalization

Apply Generalized Procrustes Analysis to remove differences in position, scale, and rotation. Calculate the reference shape using training data only.

### Step 7: Delaunay Triangulation

Create one fixed triangular mesh using the training mean shape. Our implementation produces 111 triangles, compared with 109 in the paper.

### Step 8: Feature Extraction

Extract the coordinates of three triangle corners and the centroid (8 features per triangle), producing **888 features per image**. Save the feature CSV files in `outputs/`.

### Step 9: Model Training

Train six classical machine learning classifiers:

- K-Nearest Neighbors (KNN)
- Decision Tree (DT)
- Support Vector Machine (SVM)
- Random Forest (RF)
- Gaussian Naive Bayes (NB)
- Quadratic Discriminant Analysis (QDA)

### Step 10: Hyperparameter Tuning

Use Grid Search or Randomized Search with stratified 5-fold cross-validation. Also experiment with PCA for dimensionality reduction.

### Step 11: Model Evaluation

Evaluate models using accuracy, precision, recall, F1-score, training time, and prediction time. Save results in `master_results.csv`.

### Step 12: Comparison with the Paper

Compare original paper results with our random-split results, subject-based results, and tuned models across JAFFE, CK+, and KDEF.

## Folder layout

Put the notebooks in the project folder (the same folder that contains datasets, models and outputs).

```
ML_Project_GroupXX/
  README.md
  requirements.txt
  Feature_Extraction.ipynb
  code/
    1-KNN.ipynb
    2-Decision_Tree.ipynb
    3-SVM.ipynb
    4_Random_Forest.ipynb
    5_Naive_Bayes.ipynb
    6_QDA.ipynb
    master_results.csv
  datasets/            (NOT uploaded, see below)
    JAFFE/
    CK+/
    KDEF_and_AKDEF/KDEF/(not for distribution)
  models/
    shape_predictor_68_face_landmarks.dat
    haarcascade_frontalface_default.xml
  outputs/             (made by Feature_Extraction.ipynb;run it)
```

## Setup

Open Anaconda Prompt and run these one at a time:

```
conda create -n fer python=3.10
conda activate fer
pip install -r requirements.txt
python -c "import dlib; print(dlib.__version__)"
```

If a version number prints, Dlib is installed.

Then download two files into the models/ folder:

1. shape_predictor_68_face_landmarks.dat (Dlib 68-point face landmark model)
2. haarcascade_frontalface_default.xml (comes with OpenCV)

## Dataset access (we do not share the data)

| Dataset | Source                               | Put in                        | Notes                                                                                               |
| ------- | ------------------------------------ | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| JAFFE   | Zenodo                               | datasets/JAFFE/               | 213 images, 10 people, 7 expressions. Lyons et al. (1998)                                           |
| CK+     | Kaggle copy                          | datasets/CK+/                 | One folder per emotion. The Kaggle copy may differ from the original. Lucey et al. (2010)           |
| KDEF    | Official KDEF site (request)         | datasets/KDEF_and_AKDEF/KDEF/ | We use frontal images (S suffix): 490 images, 70 people. Research use only. Lundqvist et al. (1998) |
| MUG     | Aristotle University of Thessaloniki | not used                      | Access pending. Aifanti et al. (2010)                                                               |

## How to run

1. Run `Feature_Extraction.ipynb` first. It:
   - reads emotion labels and person IDs from the file names
   - detects faces (Viola-Jones) and finds 68 landmarks (Dlib)
   - splits train/test by person (80/20, seed 42) and also randomly (80/20, seed 42)
   - applies GPA using training data only
   - builds one fixed Delaunay mesh (111 triangles) and 888 features per image
   - saves landmarks, GPA data and feature CSVs into outputs/
2. Run the six classifier notebooks in any order. Each one trains the default and the
   tuned model on each dataset, for the subject-based split and the random split.
   The KNN, SVM and tuned notebooks also show a predicted test image (demo).
3. All results are collected in `master_results.csv`
   (accuracy, precision, recall, F1-score, training time, prediction time).

## Important settings

- Random seed: 42 everywhere (splits, models, cross-validation)
- Main result: subject-based split (no person in both train and test)
- Random split: only to compare with the paper (same person can be in both sets)
- GPA and the triangle mesh come from training data only (no leakage)
- Features: 111 triangles x 8 numbers (3 corners x,y + centroid x,y) = 888
- Default models: RF (seed 42), GaussianNB, QDA, KNN (k=5, scaled), DT (seed 42), SVM (linear, C=1, scaled)
- Tuning: stratified 5-fold cross-validation search; PCA used for QDA, NB and RF

## Main findings

- SVM is the most reliable classifier overall.
- Random-split scores are higher because the same person appears in train and test.
  Subject-based scores are the honest ones.
- QDA does not reach the paper's scores unless PCA is used.

## Known issues

- Dlib landmarks are used (the paper says AAM/ASM in its algorithm but Dlib in Section 5.1).
- We get 111 triangles, the paper says 109.
- Our CK+ copy has about 3 frames per sequence (964 images).
- The Decision Tree JAFFE subject-split row in master_results.csv needs a re-run.
- Similarity metrics (MSE, PSNR and others) are not reproduced.

## Citations

Ayeche and Alti (2021); Lucey et al. (2010) CK+; Lyons et al. (1998) JAFFE;
Lundqvist et al. (1998) KDEF; Aifanti et al. (2010) MUG; King (2009) Dlib;
Viola and Jones (2001); Pedregosa et al. (2011) scikit-learn.
