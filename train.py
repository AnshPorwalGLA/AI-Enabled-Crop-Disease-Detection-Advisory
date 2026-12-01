import argparse, json
from pathlib import Path
import tensorflow as tf

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True, help="Folder containing one subfolder per class")
    parser.add_argument("--epochs", type=int, default=12)
    args = parser.parse_args()
    data_dir = Path(args.data)
    if not data_dir.exists():
        raise SystemExit(f"Dataset folder not found: {data_dir}")

    train = tf.keras.utils.image_dataset_from_directory(
        data_dir, validation_split=0.2, subset="training", seed=42,
        image_size=(224, 224), batch_size=32
    )
    val = tf.keras.utils.image_dataset_from_directory(
        data_dir, validation_split=0.2, subset="validation", seed=42,
        image_size=(224, 224), batch_size=32
    )
    class_names = train.class_names
    autotune = tf.data.AUTOTUNE
    train = train.map(lambda x, y: (tf.cast(x, tf.float32) / 255.0, y)).prefetch(autotune)
    val = val.map(lambda x, y: (tf.cast(x, tf.float32) / 255.0, y)).prefetch(autotune)

    augmentation = tf.keras.Sequential([
        tf.keras.layers.RandomFlip("horizontal"),
        tf.keras.layers.RandomRotation(0.08),
        tf.keras.layers.RandomZoom(0.1)
    ])
    base = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3), include_top=False, weights="imagenet"
    )
    base.trainable = False
    inputs = tf.keras.Input((224, 224, 3))
    x = augmentation(inputs)
    x = base(x, training=False)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dropout(0.25)(x)
    outputs = tf.keras.layers.Dense(len(class_names), activation="softmax")(x)
    model = tf.keras.Model(inputs, outputs)
    model.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
    model.fit(train, validation_data=val, epochs=args.epochs)
    out = Path(__file__).resolve().parents[1] / "backend" / "models"
    out.mkdir(parents=True, exist_ok=True)
    model.save(out / "crop_disease.keras")
    (out / "class_names.json").write_text(json.dumps(class_names, indent=2), encoding="utf-8")
    print(f"Saved model and {len(class_names)} classes to {out}")

if __name__ == "__main__":
    main()
