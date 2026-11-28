import os
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, Model
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.model_selection import train_test_split
import json
import zipfile
import shutil

CLASS_NAMES = [
    "Melanocytic nevi",
    "Melanoma",
    "Benign keratosis",
    "Basal cell carcinoma",
    "Actinic keratosis",
    "Vascular lesion",
    "Dermatofibroma"
]

SEVERITY = {
    "Melanocytic nevi": "low",
    "Melanoma": "high",
    "Benign keratosis": "low",
    "Basal cell carcinoma": "high",
    "Actinic keratosis": "medium",
    "Vascular lesion": "medium",
    "Dermatofibroma": "low"
}

DISEASE_INFO = {
    "Melanocytic nevi": {
        "description": "Commonly known as moles. Usually benign pigmented spots on the skin.",
        "advice": "Monitor for changes in size, shape, or color. Generally harmless.",
        "see_doctor": False
    },
    "Melanoma": {
        "description": "A serious form of skin cancer that develops from melanocytes.",
        "advice": "Seek immediate medical attention. Early detection is critical.",
        "see_doctor": True
    },
    "Benign keratosis": {
        "description": "Non-cancerous skin growths that appear as waxy, scaly patches.",
        "advice": "Usually harmless. Consult a dermatologist if irritated or changing.",
        "see_doctor": False
    },
    "Basal cell carcinoma": {
        "description": "The most common type of skin cancer, grows slowly and rarely spreads.",
        "advice": "Consult a dermatologist soon. Highly treatable when caught early.",
        "see_doctor": True
    },
    "Actinic keratosis": {
        "description": "Rough, scaly patches caused by years of sun exposure. Pre-cancerous.",
        "advice": "See a doctor — can develop into skin cancer if untreated.",
        "see_doctor": True
    },
    "Vascular lesion": {
        "description": "Abnormalities of blood vessels including hemangiomas and port-wine stains.",
        "advice": "Usually benign. Consult a doctor if growing or bleeding.",
        "see_doctor": False
    },
    "Dermatofibroma": {
        "description": "Harmless skin growths that usually appear on the legs.",
        "advice": "Benign and harmless. No treatment usually needed.",
        "see_doctor": False
    }
}

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 10
MODEL_PATH = "model/skin_model.h5"
METADATA_PATH = "model/metadata.json"


def build_model(num_classes: int) -> Model:
    base = MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights="imagenet"
    )
    base.trainable = False

    inputs = tf.keras.Input(shape=(224, 224, 3))
    x = base(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(256, activation="relu")(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation="softmax")(x)

    model = Model(inputs, outputs)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"]
    )
    return model


def get_data_generators(data_dir: str):
    train_datagen = ImageDataGenerator(
        rescale=1.0 / 255,
        rotation_range=20,
        width_shift_range=0.1,
        height_shift_range=0.1,
        horizontal_flip=True,
        validation_split=0.2
    )

    train_gen = train_datagen.flow_from_directory(
        data_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        subset="training",
        shuffle=True
    )

    val_gen = train_datagen.flow_from_directory(
        data_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        subset="validation",
        shuffle=False
    )

    return train_gen, val_gen


def train(data_dir: str = "data/organized"):
    print("\n🔧 Building model...")
    model = build_model(len(CLASS_NAMES))
    model.summary()

    print("\n📂 Loading data generators...")
    train_gen, val_gen = get_data_generators(data_dir)

    os.makedirs("model", exist_ok=True)

    callbacks = [
        tf.keras.callbacks.ModelCheckpoint(
            MODEL_PATH, save_best_only=True, monitor="val_accuracy", verbose=1
        ),
        tf.keras.callbacks.EarlyStopping(
            patience=3, monitor="val_accuracy", restore_best_weights=True
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss", factor=0.5, patience=2, verbose=1
        )
    ]

    print("\n🚀 Starting training...")
    history = model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=EPOCHS,
        callbacks=callbacks
    )

    metadata = {
        "class_names": CLASS_NAMES,
        "severity": SEVERITY,
        "disease_info": DISEASE_INFO,
        "img_size": list(IMG_SIZE),
        "val_accuracy": float(max(history.history.get("val_accuracy", [0])))
    }
    with open(METADATA_PATH, "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"\n✅ Training complete! Model saved to {MODEL_PATH}")
    print(f"📊 Best validation accuracy: {metadata['val_accuracy']:.2%}")


if __name__ == "__main__":
    train()