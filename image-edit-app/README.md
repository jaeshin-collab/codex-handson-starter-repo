# Image Edit App

Simple web application with a Python (Flask) backend and a React-based frontend. Upload an image, describe your edit, and the backend calls OpenAI's `gpt-image-1-mini` model to return the modified image.

## Project layout
```
image-edit-app/
├── backend/           # Flask API
├── frontend/          # React UI (served without a bundler dependency)
├── uploaded_image/    # Stored uploads
├── edited_image/      # Edited results
├── .env.example       # Copy to .env and set your keys
└── README.md
```

## Prerequisites
- Python 3.10+
- Node.js 18+
- An OpenAI API key with access to `gpt-image-1-mini`

## Setup
1. **Environment variables**
   - Copy `.env.example` to `.env` in `image-edit-app/` and set `OPENAI_API_KEY`.
   - Optionally set `API_BASE_URL` (defaults to `http://localhost:8000/api`).

2. **Backend**
   ```bash
   cd image-edit-app/backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   python app.py  # runs on http://localhost:8000
   ```

3. **Frontend**
   - The frontend uses global React scripts from a CDN and ships with a lightweight build step that simply copies static assets.
   ```bash
   cd image-edit-app/frontend
   npm run build            # outputs to dist/
   npm run dev              # serves dist/ at http://localhost:5173
   ```
   - The API base URL injected at build time comes from `API_BASE_URL` or defaults to `http://localhost:8000/api`.
   - Ensure the environment can reach `https://unpkg.com` to load the React runtime. If outbound access is blocked, download those UMD builds locally and update `src/index.html` to point to the local copies.

4. **Usage**
   - Start the backend.
   - Start the frontend server.
   - Upload an image, add your edit instructions, and click **Generate**. The edited image will appear in the right column and is saved under `edited_image/`.

## Notes
- Uploaded images are stored under `uploaded_image/` and edited results under `edited_image/`.
- Backend errors (e.g., missing API key) are returned as JSON for the UI to display.
