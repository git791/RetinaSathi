# NetraMitra — Explainable AI for Diabetic Retinopathy Screening in Rural India

**One-line summary:** NetraMitra is an explainable AI retinal screening prototype combining a MATLAB-compiled deep learning pipeline, FastAPI, Google Gemini 2.5 Flash-Lite explanations, and a Next.js clinical web app for rural Diabetic Retinopathy (DR) triage.

> **Smart India Hackathon (SIH) 2026** — Problem Statement ID: **26038** | Organization: **MathWorks** | Category: **Software** | Theme: **MedTech / BioTech / HealthTech**  
> **Naming note:** The project is named **NetraMitra** across the UI, API, and documentation (the GitHub repository and `retinasathi-ai/` folder retain the earlier `RetinaSathi` slug).

---

## 🔗 Live Demo & Visual Preview

- **Live Demo:** *Not currently hosted publicly* (AWS ECS Fargate backend is scaled to 0 when idle to avoid cloud charges; run locally in under 5 minutes using the [Installation Guide](#-installation--local-setup)).
- **Screenshots & Walkthrough:** *(Add captures from your local run to `docs/assets/` and link them below)*
  - **Upload & Quality Gate** (`/screening/new`) — Fundus image upload, eye selection, and image adequacy check
  - **Screening Result + Grad-CAM** (`/screening/[id]/result`) — DR severity grade, attention heatmap overlay, and Gemini plain-language summary
  - **Ophthalmologist Review Queue** (`/review`) — Demo triage queue for referable cases
  - **Short Demo Video / GIF** — End-to-end upload → grading → explanation flow

---

## ✅ What Works Today (Honest Status)

| Capability | Status | Details |
| :--- | :--- | :--- |
| **Image Upload & Magic-Byte Validation** | **Working** | `POST /api/v1/screenings` validates JPEG, PNG, and WebP file headers before processing. |
| **DR Screening Pipeline (Mock Mode)** | **Mocked** | `MATLAB_MODE=mock` returns deterministic sample output (`Level 2 — Moderate DR`, `0.85` confidence) for any valid image so the stack can be tested without MATLAB. |
| **DR Screening Pipeline (Compiled Mode)** | **Working (Requires Artifacts)** | `MATLAB_MODE=compiled` invokes the compiled `retinasathimodel` Python SDK package inside the MATLAB Runtime `r2026a` Docker image. Compiled `.mat` / `.ctf` binaries are excluded from git to avoid repo bloat—host via GitHub Releases or Git LFS. |
| **Gemini Plain-Language Explanation** | **Working** | `POST /api/v1/explain` uses `gemini-2.5-flash-lite` with strict non-diagnostic guardrails and 3-attempt exponential-backoff retry. Falls back to a mock message if disabled. |
| **Frontend Screening Flow (`/screening/new`, `/screening/[id]/result`)** | **Working** | Supports `mock` mode (default) and `api` mode (`NEXT_PUBLIC_SCREENING_MODE=api`). |
| **Dashboard, Review Queue, Patients, Reports, Analytics, Simulation** | **Mocked (Demo Data)** | Powered by `src/mock/demoData.ts` with a visible **Demo data** banner; no persistent database backend yet. |
| **Lesion Segmentation (Microaneurysms, Exudates, Hemorrhages, Neovascularization)** | **Planned** | **Not implemented in the current MVP.** Grad-CAM visualizes *model attention*, not explicit lesion boundaries. |
| **Raw MATLAB `.m` & Simulink `.slx` Source Files** | **Not in Repo** | Training scripts, `.m` pipeline source, and Simulink `.slx` models are not stored in this repository. |
| **Clinical Validation (>90% Sensitivity, >85% Specificity)** | **Target (PS 26038)** | These are the target benchmarks from SIH Problem Statement 26038; no test-set confusion matrix or clinical evaluation report is included in this repo yet. |

---

## 🎯 Problem, Users & Why This Approach

### The Problem
India has over **77 million diabetic adults** — the second highest globally. Diabetic Retinopathy (DR) affects roughly **18%** of this population and is a leading cause of preventable blindness. Early screening can prevent up to **90%** of vision loss, but rural India has roughly **1 ophthalmologist per 100,000 people**, making mass manual screening infeasible. Meanwhile, many existing AI tools behave like opaque black boxes and fail on blurry or poorly lit images captured by portable fundus cameras in field clinics.

### Who Faces This Problem
- **ASHA / Frontline Health Workers:** Need simple, high-contrast upload workflows on low-end devices with immediate feedback if a photo is too blurry or dark to grade.
- **District Ophthalmologists:** Need a fast triage queue highlighting referable cases (Level 2+) alongside model attention evidence so they can validate screenings rapidly.
- **Patients in Rural PHCs:** Need clear, non-alarmist explanations and referral guidance rather than raw probability numbers.

### Our Approach & Solution
NetraMitra splits screening into four decoupled stages:
1. **Quality Gate First:** Validate file format (`JPEG`, `PNG`, `WebP`) and image adequacy before running classification; reject ungradeable images with recapture guidance.
2. **Compiled MATLAB Inference:** Run the deep learning DR classifier (Levels 0–4 on the International Clinical DR Scale) and generate a **Grad-CAM** attention overlay via MATLAB Runtime.
3. **Guarded LLM Explanation:** Pass only deterministic screening metrics (never PII or raw images) to **Gemini 2.5 Flash-Lite** with strict system instructions prohibiting medical diagnosis or lesion invention.
4. **Human-in-the-Loop Triage:** Surface referable cases and demo workflow views in a Next.js clinical interface with explicit **Demo data / Mock mode** labeling.

### Why This Approach?
- **Compiled MATLAB Runtime in Docker:** Avoids per-seat MATLAB desktop licenses in production while letting researchers develop models in MATLAB toolboxes and deploy via standard AWS ECS containers.
- **Downstream-Only LLM:** Separating *classification* (MATLAB) from *explanation* (Gemini) prevents LLM hallucination from altering clinical grades.
- **Mock Mode + Demo Banners:** Lets developers, judges, and frontend engineers test the full UI and API contract safely without needing a 10 GB MATLAB Runtime container locally.

---

## 🗺️ Repository Map (Folder → Purpose)

```text
RetinaSathi/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS, /health endpoint
│   │   ├── config.py                # Pydantic v2 settings (.env loader)
│   │   ├── schemas.py               # Request/response contracts
│   │   ├── routes/screening.py      # /api/v1/screenings & /api/v1/explain
│   │   ├── services/
│   │   │   ├── matlab_service.py    # Mock & compiled MATLAB Runtime inference
│   │   │   └── explanation_service.py # Gemini 2.5 Flash-Lite + retry logic
│   │   └── utils/image_utils.py     # Magic-byte validation (JPEG/PNG/WebP)
│   ├── tests/                       # Pytest suite (screening & explanation)
│   ├── Dockerfile                   # Ubuntu + MATLAB Runtime r2026a + Uvicorn
│   └── requirements.txt
├── retinasathi-ai/                  # Next.js 16 / React 19 / Tailwind frontend
│   ├── src/app/                     # App Router pages (dashboard, screening, review, patients, reports, help)
│   ├── src/components/              # Layout shell (with Demo banner), screening & review UI
│   ├── src/services/screeningService.ts # Singleton service (mock or API mode)
│   └── src/mock/demoData.ts         # Sample clinical records for demo screens
├── docs/
│   └── LLM_EXPLAINABILITY.md        # Safety boundaries & Gemini prompt design
├── LICENSE                          # MIT License
└── README.md
```

---

## 🔄 Upload-to-Result Data Flow

```text
[1. Frontend (/screening/new)]
   User selects eye + uploads JPEG/PNG/WebP fundus image
        │
        ▼  POST /api/v1/screenings (multipart/form-data)
[2. FastAPI Route (backend/app/routes/screening.py)]
   Checks non-empty payload + magic bytes (JPEG / PNG / WebP)
        │
        ▼
[3. MatlabScreeningService (backend/app/services/matlab_service.py)]
   ├── MATLAB_MODE=mock     ──► Returns deterministic Level 2 (0.85) sample payload
   └── MATLAB_MODE=compiled ──► Runs retinasathimodel.retinaSathiScreen(img_array)
                                Returns quality scores, DR level (0–4), Grad-CAM PNG
        │
        ▼  (Optional) POST /api/v1/explain (JSON metrics, NO PII)
[4. ExplanationService (backend/app/services/explanation_service.py)]
   Calls Gemini 2.5 Flash-Lite with 3-attempt exponential backoff
   Returns 100–180 word plain-language summary + clinical disclaimer
```

---

## 🧩 Core Implementation Snippets

### 1. Magic-Byte Image Validation ([`backend/app/utils/image_utils.py`](backend/app/utils/image_utils.py))
Rejects spoofed extensions or corrupt files before inference:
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

### 2. Guarded Gemini Explanation with Exponential Backoff ([`backend/app/services/explanation_service.py`](backend/app/services/explanation_service.py))
Ensures transient network drops in rural clinics retry cleanly without altering the DR prediction:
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

## 📡 Sample API Requests & Responses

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
Unit tests in `backend/tests/` generate synthetic in-memory PNG/JPEG fixtures. For real retinal fundus testing, use open research datasets referenced in PS 26038:
- [APTOS 2019 Blindness Detection](https://www.kaggle.com/c/aptos2019-blindness-detection)
- [IDRiD (Indian Diabetic Retinopathy Image Dataset)](https://ieeedataport.org/open-access/indian-diabetic-retinopathy-image-dataset-idrid)
- [DRIVE (Vessel Extraction)](https://drive.grand-challenge.org/)
- [Messidor-2](https://www.adcis.net/en/third-party/messidor2/)

---

## 💻 Installation & Local Setup

### Prerequisites
- **Python 3.9+** and **Node.js 18+**
- **Optional:** Docker & MATLAB Runtime `R2026a` (for `compiled` mode)

### 1. Backend (`backend/`)
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate  |  Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Set MATLAB_MODE=mock and optionally GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```
- Swagger UI: `http://localhost:8000/docs`
- Run tests (from `backend/`): `python -m pytest tests/`

### 2. Frontend (`retinasathi-ai/`)
```bash
cd retinasathi-ai
npm install
npm run dev
```
- App URL: `http://localhost:3000`
- Production build check: `npm run build`
- To connect the frontend to the local FastAPI backend, set `NEXT_PUBLIC_SCREENING_MODE=api` and `NEXT_PUBLIC_API_URL=http://localhost:8000` in `.env.local`.

### 3. AWS Cloud Architecture (Backend)
The backend is containerized (`backend/Dockerfile`) on top of `containers.mathworks.com/matlab-runtime:r2026a` and configured for **Amazon ECS (Fargate)** in `ap-south-1`:
- **Amazon ECR:** Stores the backend Docker image.
- **Amazon ECS (Fargate):** Runs the FastAPI + MATLAB Runtime task (`2 vCPU`, `8 GB RAM`).
- **AWS Secrets Manager & IAM:** Injects `GEMINI_API_KEY` at runtime without baking secrets into images.
- **Amazon CloudWatch Logs & VPC:** Captures container logs (`/ecs/netramitra-backend`) inside an `awsvpc` subnet/security-group setup.

> **Large Artifacts Note:** Compiled MATLAB binaries (`backend/deployment_artifacts/build/` and `*.mat`) are excluded via `.gitignore`. Store model weights and compiled wheels in **GitHub Releases** or **Git LFS** before building the production Docker image.

---

## 📖 Technical Glossary

| Term | Meaning |
| :--- | :--- |
| **DR (Diabetic Retinopathy)** | Damage to retinal blood vessels caused by diabetes, graded 0 (No DR) to 4 (Proliferative DR). |
| **Referable DR (Level 2+)** | Moderate NPDR, Severe NPDR, or Proliferative DR requiring specialist ophthalmologist review. |
| **CLAHE** | Contrast Limited Adaptive Histogram Equalization — enhances local retinal contrast without over-amplifying noise. |
| **Grad-CAM** | Gradient-weighted Class Activation Mapping — highlights image regions that influenced the classifier's prediction (not pixel-level lesion segmentation). |
| **Magic-Byte Validation** | Inspecting the leading binary signature of an uploaded file (`PNG`, `JPEG`, `WEBP`) rather than trusting its filename extension. |
| **MATLAB Runtime (MCR)** | Standalone runtime allowing compiled MATLAB Python packages to execute without a full MATLAB desktop installation. |

---

## 👥 Team & License

**Team NetraMitra (SIH 2026 — PS 26038):**
- **BiBi Sufiya Shariff**
- **Mohammed Ayaan Adil Ahmed**
- **Likhitha Devan M**
- **Mohith B S**
- **Sinchana K A**
- **Thilak D G**

Released under the [MIT License](LICENSE).
