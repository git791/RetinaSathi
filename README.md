# NetraMitra: Explainable AI for Diabetic Retinopathy Screening in Rural India

**One-line summary:** NetraMitra is an explainable AI retinal screening prototype. It combines a MATLAB deep learning pipeline, a FastAPI backend, Google Gemini 2.5 Flash-Lite explanations, and a Next.js web app for rural Diabetic Retinopathy (DR) screening.

> **Smart India Hackathon (SIH) 2026** | Problem Statement ID: **26038** | Organization: **MathWorks** | Category: **Software** | Theme: **MedTech / BioTech / HealthTech**  
> **Naming note:** The project is named **NetraMitra** in the app, API, and docs. The GitHub repo (`RetinaSathi`) and `retinasathi-ai/` folder keep the older name.

---

## Live Demo & Previews

- **Live Demo:** Not hosted publicly right now. The AWS backend is scaled to 0 when idle to save cloud costs. You can run the full app locally in under 5 minutes using the [Setup Guide](#how-to-run-locally).

### Walkthrough GIF (Upload -> Result -> Model Attention)

![NetraMitra Upload to Result Flow](docs/assets/demo.gif)

### Screenshots

| Landing Page (3D Eye Hero) | New Screening (Upload & Quality Gate) |
| :---: | :---: |
| ![Landing Page](docs/assets/home-hero.png) | ![New Screening](docs/assets/screening-new.png) |

| Clinical Dashboard (Demo Data) | Ophthalmologist Review Queue (Demo Data) |
| :---: | :---: |
| ![Dashboard](docs/assets/dashboard.png) | ![Review Queue](docs/assets/review-queue.png) |

---

## What Works Today (Honest Status)

| Feature | Status | Details |
| :--- | :--- | :--- |
| **Image Upload & File Check** | **Working** | `POST /api/v1/screenings` checks JPEG, PNG, and WebP file headers before running inference. |
| **DR Screening (Mock Mode)** | **Mocked** | `MATLAB_MODE=mock` returns a fixed sample result (`Level 2: Moderate DR`, `0.85` confidence) for any valid image so you can test without MATLAB. |
| **DR Screening (Compiled Mode)** | **Working (Needs Build Files)** | `MATLAB_MODE=compiled` runs the compiled `retinasathimodel` Python package inside the MATLAB Runtime `r2026a` Docker image. Large `.mat` and build binaries are excluded from git (use GitHub Releases or Git LFS). |
| **Gemini Simple Explanation** | **Working** | `POST /api/v1/explain` uses `gemini-2.5-flash-lite` with strict rules (no medical diagnosis) and 3 automatic retries on network errors. Falls back to a mock message if disabled. |
| **Screening UI (`/screening/new`, `/screening/[id]/result`)** | **Working** | Works in both `mock` mode (default) and `api` mode (`NEXT_PUBLIC_SCREENING_MODE=api`), sending the uploaded image to `POST /api/v1/screenings` and keeping results after page reload. |
| **Dashboard, Review Queue, Patients, Reports, Analytics, Simulation** | **Mocked (Demo Data)** | Uses sample data from `src/mock/demoData.ts` with a visible **Demo data** banner. No database is connected yet. |
| **Lesion Segmentation (Microaneurysms, Exudates, Hemorrhages, Neovascularization)** | **Planned** | **Not built in this MVP.** Grad-CAM shows where the model looked, not exact lesion outlines. |
| **Raw MATLAB `.m` & Simulink `.slx` Files** | **Not in Repo** | Training scripts, `.m` source files, and `.slx` simulation models are not stored in this repository. |
| **Clinical Validation (>90% Sensitivity, >85% Specificity)** | **Target (PS 26038)** | These are the target goals from SIH Problem Statement 26038. No test-set confusion matrix or clinical evaluation report is in this repo yet. |

---

## Problem, Users, Approach & Solution

### The Problem
India has over **77 million diabetic adults**, the second highest in the world. Diabetic Retinopathy (DR) affects about **18%** of them and is a major cause of preventable blindness. Early screening can prevent up to **90%** of vision loss, yet rural India has roughly **1 eye specialist per 100,000 people**. Manual screening at this scale is not possible. Many AI tools also act like black boxes and fail on blurry or dark photos taken on portable cameras in rural clinics.

### Who Faces This Problem
- **ASHA and Frontline Health Workers:** Need large, clear buttons and instant feedback if a photo is too blurry or dark, even on low-end phones.
- **District Ophthalmologists:** Need a fast review queue with referable cases (Level 2+) and visual evidence side by side.
- **Rural Patients:** Need clear, simple explanations and next steps instead of confusing medical scores.

### Our Approach & Solution
NetraMitra breaks screening into four clear steps:
1. **Check Image Quality First:** Verify file format (`JPEG`, `PNG`, `WebP`) and image quality before grading. Reject bad photos and ask for a recapture.
2. **Run MATLAB Grading:** Classify the image on the International Clinical DR Scale (Levels 0 to 4) and build a **Grad-CAM** attention map.
3. **Explain in Simple Words:** Send only the non-personal score details (never patient names or photos) to **Gemini 2.5 Flash-Lite**. Strict rules stop the LLM from making a diagnosis or guessing lesions.
4. **Human Review:** Show referable cases and sample dashboards in a Next.js app with clear **Demo data** and **Mock mode** labels.

### Why This Approach?
- **Compiled MATLAB in Docker:** Lets the team build models with MATLAB toolboxes and deploy them in standard cloud containers without per-user desktop licenses.
- **Separate Classification and Explanation:** MATLAB decides the grade, and Gemini only explains it. This stops LLM hallucinations from changing medical results.
- **Honest Mock Mode:** Developers and judges can test the full workflow locally without installing the 10 GB MATLAB Runtime.

---

## Folder Map (Folder -> Purpose)

```text
RetinaSathi/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS, and /health route
│   │   ├── config.py                # Reads .env settings using Pydantic v2
│   │   ├── schemas.py               # Input and output JSON models
│   │   ├── routes/screening.py      # /api/v1/screenings and /api/v1/explain routes
│   │   ├── services/
│   │   │   ├── matlab_service.py    # Mock and compiled MATLAB Runtime screening
│   │   │   └── explanation_service.py # Gemini 2.5 Flash-Lite calls with retries
│   │   └── utils/image_utils.py     # Checks JPEG, PNG, and WebP magic bytes
│   ├── tests/                       # Pytest unit tests
│   ├── Dockerfile                   # Ubuntu + MATLAB Runtime r2026a + Uvicorn
│   └── requirements.txt
├── retinasathi-ai/                  # Next.js 16 / React 19 / Tailwind frontend
│   ├── src/app/                     # Landing (/), /how-it-works, /dashboard, /screening, /review, /patients, /reports, /simulation
│   ├── src/components/              # Layout shell (Demo banner), 3D public scenes, clinical cards
│   ├── src/i18n/                    # English, Hindi, and Kannada text strings
│   ├── src/services/screeningService.ts # Switches between mock and live API mode
│   └── src/mock/demoData.ts         # Sample data for demo pages
├── docs/
│   └── LLM_EXPLAINABILITY.md        # Safety rules and Gemini prompt design
├── LICENSE                          # MIT License
└── README.md
```

---

## Upload-to-Result Flow

```text
[1. Frontend (/screening/new)]
   Health worker picks eye (left/right) and uploads a JPEG, PNG, or WebP photo
        |
        v  POST /api/v1/screenings (multipart/form-data)
[2. FastAPI Route (backend/app/routes/screening.py)]
   Checks the file is not empty and verifies JPEG / PNG / WebP magic bytes
        |
        v
[3. MatlabScreeningService (backend/app/services/matlab_service.py)]
   |-- MATLAB_MODE=mock     --> Returns sample Level 2 (0.85 confidence) output
   '-- MATLAB_MODE=compiled --> Calls retinasathimodel.retinaSathiScreen(img_array)
                                Returns quality scores, DR level (0-4), and Grad-CAM image
        |
        v  (Optional) POST /api/v1/explain (JSON scores only, NO patient PII)
[4. ExplanationService (backend/app/services/explanation_service.py)]
   Calls Gemini 2.5 Flash-Lite (up to 3 retries with backoff)
   Returns a short plain-language summary and disclaimer
```

---

## Key Code Snippets

### 1. File Header Check ([`backend/app/utils/image_utils.py`](backend/app/utils/image_utils.py))
Checks real file bytes instead of trusting the file extension:
```python
def validate_image_format(content: bytes) -> bool:
    if len(content) < 12:
        return False
    if content.startswith(b'\x89PNG\r\n\x1a\n'):
        return True
    if content.startswith(b'\xff\xd8\xff'):
        return True
    if content.startswith(b'RIFF') and content[8:12] == b'WEBP':
        return True
    return False
```

### 2. Gemini Explanation with Retries ([`backend/app/services/explanation_service.py`](backend/app/services/explanation_service.py))
Retries up to 3 times if a rural clinic has a brief network drop:
```python
for attempt in range(max_retries):
    try:
        response = self.client.models.generate_content(
            model=self.model_name,
            contents=prompt,
            config=genai.types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.2,
            ),
        )
        return ExplanationResponse(success=True, explanation=response.text, model=self.model_name)
    except Exception as e:
        logger.error(f"Gemini API Error (attempt {attempt + 1}/{max_retries}): {e}")
        if attempt == max_retries - 1:
            return ExplanationResponse(success=False, error="AI explanation service unavailable")
        time.sleep(base_delay * (2 ** attempt))
```

---

## Sample API Requests & Responses

### Health Check (`GET /health`)
```json
{
  "status": "ok",
  "service": "netramitra-backend",
  "matlab": "not_connected"
}
```

### Run Screening (`POST /api/v1/screenings`)
```bash
curl -X POST http://localhost:8000/api/v1/screenings \
  -F "image=@sample_fundus.jpg" \
  -F "patient_id=PAT-1001" \
  -F "eye=LEFT"
```
**Sample Response (Mock Mode):**
```json
{
  "screeningId": "SCR-PY-A1B2C3",
  "status": "COMPLETED",
  "quality": {
    "status": "GOOD",
    "action": "PROCEED",
    "message": "Image quality is sufficient.",
    "score": 1.0,
    "focusScore": 1.0,
    "illuminationScore": 1.0,
    "fovScore": 1.0,
    "fovFraction": 0.6
  },
  "processedImage": "data:image/png;base64,...",
  "aiResult": {
    "predictedLevel": 2,
    "predictedClass": "Moderate DR",
    "confidence": 0.85,
    "referable": true,
    "referralStatus": "REFERABLE",
    "recommendation": "Refer to ophthalmologist"
  },
  "explainability": {
    "type": "GRAD_CAM",
    "image": "data:image/png;base64,..."
  }
}
```

### Test Images
The tests in `backend/tests/` create small in-memory PNG and JPEG images automatically. For real retinal photos, download from the public datasets listed in PS 26038:
- [APTOS 2019 Blindness Detection](https://www.kaggle.com/c/aptos2019-blindness-detection)
- [IDRiD (Indian Diabetic Retinopathy Image Dataset)](https://ieeedataport.org/open-access/indian-diabetic-retinopathy-image-dataset-idrid)
- [DRIVE (Vessel Extraction)](https://drive.grand-challenge.org/)
- [Messidor-2](https://www.adcis.net/en/third-party/messidor2/)

---

## How to Run Locally

### Requirements
- **Python 3.11 to 3.13+** and **Node.js 18+**
- **Optional:** Docker and MATLAB Runtime `R2026a` (for `compiled` mode)

### 1. Start the Backend (`backend/`)
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate  |  Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Set MATLAB_MODE=mock and add GEMINI_API_KEY if needed
uvicorn app.main:app --reload --port 8000
```
- API Docs: `http://localhost:8000/docs`
- Run tests (from `backend/`): `python -m pytest tests/`

### 2. Start the Frontend (`retinasathi-ai/`)
```bash
cd retinasathi-ai
npm install
npm run dev
```
- Open `http://localhost:3000` in your browser.
- Production build check: `npm run build`
- To connect to the local FastAPI backend, set `NEXT_PUBLIC_SCREENING_MODE=api` and `NEXT_PUBLIC_API_URL=http://localhost:8000` in `.env.local`.

### 3. AWS Cloud Setup (Backend)
The backend Docker image (`backend/Dockerfile`) uses `containers.mathworks.com/matlab-runtime:r2026a` and is set up for **Amazon ECS (Fargate)** in `ap-south-1`:
- **Amazon ECR:** Stores the backend Docker image.
- **Amazon ECS (Fargate):** Runs the FastAPI + MATLAB Runtime container (`2 vCPU`, `8 GB RAM`).
- **AWS Secrets Manager & IAM:** Injects `GEMINI_API_KEY` safely at runtime.
- **Amazon CloudWatch Logs & VPC:** Collects logs (`/ecs/netramitra-backend`) inside an `awsvpc` network.

> **Large Files Note:** Compiled MATLAB binaries (`backend/deployment_artifacts/build/` and `*.mat`) are ignored in git. Store them in **GitHub Releases** or **Git LFS** before building the production Docker image.

---

## Technical Glossary

| Term | Meaning |
| :--- | :--- |
| **DR (Diabetic Retinopathy)** | Eye damage from diabetes, graded from 0 (No DR) to 4 (Proliferative DR). |
| **Referable DR (Level 2+)** | Moderate, Severe, or Proliferative DR that needs a specialist doctor review. |
| **CLAHE** | Contrast Limited Adaptive Histogram Equalization. Improves local contrast in dark or uneven photos. |
| **Grad-CAM** | A heatmap showing which parts of the image pushed the model toward its prediction. It is not lesion segmentation. |
| **Magic-Byte Check** | Reading the first bytes of a file (`PNG`, `JPEG`, `WEBP`) to confirm its true format. |
| **MATLAB Runtime (MCR)** | Free runtime that runs compiled MATLAB Python packages without a full MATLAB desktop install. |

---

## Team & License

**Team NetraMitra (SIH 2026, PS 26038):**
- **BiBi Sufiya Shariff**
- **Mohammed Ayaan Adil Ahmed**
- **Likhitha Devan M**
- **Mohith B S**
- **Sinchana K A**
- **Thilak D G**

Released under the [MIT License](LICENSE).
