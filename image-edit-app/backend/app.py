import base64
import os
import uuid
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from openai import OpenAI

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploaded_image"
EDITED_DIR = BASE_DIR / "edited_image"

for directory in (UPLOAD_DIR, EDITED_DIR):
    directory.mkdir(parents=True, exist_ok=True)

api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise RuntimeError("OPENAI_API_KEY is not set. Please configure it in your .env file.")

app = Flask(__name__)
CORS(app)
client = OpenAI(api_key=api_key)


def edit_image_based_on_prompt(original_image: Path, prompt: str) -> bytes:
    """Edit the image using the OpenAI Images API and return the raw bytes."""
    with original_image.open("rb") as image_file:
        result = client.images.edit(
            model="gpt-image-1-mini",
            image=[image_file],
            prompt=prompt,
        )

    image_base64 = result.data[0].b64_json
    return base64.b64decode(image_base64)


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok"})


@app.route("/api/edit-image", methods=["POST"])
def edit_image():
    prompt = request.form.get("prompt", "").strip()
    image_file = request.files.get("image")

    if not prompt:
        return jsonify({"error": "Prompt is required."}), 400

    if image_file is None or image_file.filename == "":
        return jsonify({"error": "Image file is required."}), 400

    extension = Path(image_file.filename).suffix or ".png"
    original_filename = f"{uuid.uuid4().hex}{extension}"
    original_path = UPLOAD_DIR / original_filename
    image_file.save(original_path)

    try:
        edited_bytes = edit_image_based_on_prompt(original_path, prompt)
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": f"Failed to edit image: {exc}"}), 500

    edited_filename = f"edited_{uuid.uuid4().hex}.png"
    edited_path = EDITED_DIR / edited_filename
    with edited_path.open("wb") as file_out:
        file_out.write(edited_bytes)

    return jsonify({
        "editedImageUrl": f"/api/edited/{edited_filename}",
        "uploadedImage": f"/api/uploaded/{original_filename}",
    })


@app.route("/api/edited/<path:filename>", methods=["GET"])
def serve_edited_image(filename: str):
    return send_from_directory(EDITED_DIR, filename)


@app.route("/api/uploaded/<path:filename>", methods=["GET"])
def serve_uploaded_image(filename: str):
    return send_from_directory(UPLOAD_DIR, filename)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
