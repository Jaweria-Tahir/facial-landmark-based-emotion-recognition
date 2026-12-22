"""python test_artifacts.py artifacts   (folder holding the four *_gpa*.pkl files, run from backend/)"""
import sys
import pandas as pd,numpy as np,joblib

sys.path.insert(0, ".")
from preprocessing import align,features
U=(sys.argv[1] if len(sys.argv)>1 else 'artifacts').rstrip('/')+'/'
tr=pd.read_pickle(U+'train_gpa_triangles.pkl'); te=pd.read_pickle(U+'test_gpa_triangles.pkl')
print('distinct triangle meshes in train:',len({a.tobytes() for a in tr.triangles}),'test:',len({a.tobytes() for a in te.triangles}),'shape',tr.triangles.iloc[0].shape)
print('triangles identical across datasets?',len({tr[tr.dataset==d].triangles.iloc[0].tobytes() for d in tr.dataset.unique()})==1)
names={'CK+':'CKplus','KDEF':'KDEF','JAFFE':'JAFFE'}
for d in ['CK+','KDEF','JAFFE']:
    b=joblib.load(f'saved_models/subject_{names[d]}_'+{'CK+':'knn','KDEF':'svm','JAFFE':'decision_tree'}[d]+'.pkl')
    t=te[te.dataset==d]; r=tr[tr.dataset==d]
    mesh_same=np.array_equal(np.sort(b['triangles'],1),np.sort(r.triangles.iloc[0],1)) 
    g=np.array([align(p,b['mean_shape']) for p in t.landmarks]); mine=np.array(t.gpa_landmarks.tolist())
    print(d,'| mesh equal to theirs:',mesh_same,'| tri count mine/theirs',len(b['triangles']),len(r.triangles.iloc[0]),'| max GPA diff (test):',float(np.abs(g-mine).max()))
