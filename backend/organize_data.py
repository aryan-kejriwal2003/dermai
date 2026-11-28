import os
import shutil
import pandas as pd

CSV_PATH = "data/HAM10000_metadata.csv"
IMG_DIRS = ["data/HAM10000_images_part_1", "data/HAM10000_images_part_2"]
OUTPUT_DIR = "data/organized"

LABEL_MAP = {
    "nv":   "melanocytic_nevi",
    "mel":  "melanoma",
    "bkl":  "benign_keratosis",
    "bcc":  "basal_cell_carcinoma",
    "akiec":"actinic_keratosis",
    "vasc": "vascular_lesion",
    "df":   "dermatofibroma"
}

df = pd.read_csv(CSV_PATH)
os.makedirs(OUTPUT_DIR, exist_ok=True)

for label in LABEL_MAP.values():
    os.makedirs(os.path.join(OUTPUT_DIR, label), exist_ok=True)

not_found = 0
for _, row in df.iterrows():
    img_name = row["image_id"] + ".jpg"
    label_folder = LABEL_MAP.get(row["dx"])
    if not label_folder:
        continue
    for src_dir in IMG_DIRS:
        src = os.path.join(src_dir, img_name)
        if os.path.exists(src):
            dst = os.path.join(OUTPUT_DIR, label_folder, img_name)
            shutil.copy2(src, dst)
            break
    else:
        not_found += 1

print(f"Done! Images organized into {OUTPUT_DIR}")
print(f"Could not find: {not_found} images")