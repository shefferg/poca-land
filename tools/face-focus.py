# Finds where the faces are in every card and pack photo -> src/focus.json (YuNet face detector from opencv_zoo).
# Run: python3 tools/face-focus.py   (needs opencv-python-headless and the yunet model file)
import cv2, json, glob, os, sys
root = '/home/claude/poca-land/src'
det = None
out = {}
for folder in ['cards', 'packs']:
    for p in sorted(glob.glob(f'{root}/{folder}/*')):
        if not p.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')): continue
        img = cv2.imread(p)
        if img is None: continue
        h, w = img.shape[:2]
        k = 640 / max(h, w); small = cv2.resize(img, (int(w * k), int(h * k)))
        sh, sw = small.shape[:2]
        det = cv2.FaceDetectorYN.create('/home/claude/facefocus/yunet.onnx', '', (sw, sh), 0.7, 0.3, 50)
        det.setInputSize((sw, sh))
        _, faces = det.detect(small)
        if faces is None or not len(faces): continue
        faces = [f for f in faces if f[2] * f[3] > (sw * sh) * 0.0015]
        if not faces: continue
        x0 = min(f[0] for f in faces); y0 = min(f[1] for f in faces); x1 = max(f[0] + f[2] for f in faces); y1 = max(f[1] + f[3] for f in faces)
        cx, cy = (x0 + x1) / 2 / sw * 100, (y0 + y1) / 2 / sh * 100
        big = max(f[2] for f in faces) / sw  # biggest face width as part of the picture (for zooming members' circles)
        out[f'{folder}/{os.path.basename(p)}'] = [round(float(cx), 1), round(float(cy), 1), round(float(big), 3), len(faces)]
json.dump(out, open(f'{root}/focus.json', 'w'), indent=0)
print(len(out), 'images with faces')
for k, v in list(out.items())[:8]: print(k, v)
