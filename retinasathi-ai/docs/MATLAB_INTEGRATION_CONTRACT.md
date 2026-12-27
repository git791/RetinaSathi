# NetraMitra — MATLAB Integration Contract

## 1. Current Frontend Service Interface
The frontend relies on `IScreeningService` (located in `src/services/screeningService.ts`). To transition from `MockScreeningService` to a live MATLAB backend without UI changes, the backend only needs to fulfill the `processScreening` operation. The remaining methods (Patients, Reports, Analytics, Reviews) are currently handled by the frontend's persistence layer (which will eventually be a database, but remain mocked/in-memory for now). 

The primary integration point is:
```typescript
processScreening(patientId: string, imageFile: File): Promise<ApiResponse<ScreeningResult>>;
```

## 2. Required MATLAB Backend Operations
The MATLAB backend must expose a single unified inference endpoint (or a composition of two: Quality Check followed by Inference) that performs:
1. **Quality Assessment:** Evaluate focus, illumination, and field of view.
2. **Preprocessing:** If `BORDERLINE`, apply CLAHE/enhancement. If `UNGRADABLE`, halt and return immediately.
3. **DR Prediction:** If `GOOD` or `BORDERLINE` (after enhancement), pass the image through the CNN model.
4. **Explainability:** Generate a Grad-CAM activation heatmap for the predicted class.

## 3. Request Schema
**Endpoint:** `POST /api/v1/screening/analyze` (or direct to MATLAB server)
**Content-Type:** `multipart/form-data`
**Payload:**
- `image`: `File` (Blob) — The raw retinal fundus image (JPEG/PNG).
- `patient_id`: `string` (Optional/Context) — For metadata logging.

## 4. Response Schema
The UI expects the following JSON structure wrapped in the `ScreeningResult` model:

```json
{
  "success": true,
  "data": {
    "screeningId": "SCR-2026-0001",
    "timestamp": "2026-09-05T00:00:00Z",
    "qualityStatus": "GOOD", 
    "qualityDetail": {
      "focusStatus": "Sharp",
      "illuminationStatus": "Adequate"
    },
    "wasEnhanced": false,
    "predictedLevel": 2,
    "confidence": 0.813,
    "referralStatus": "REFERABLE",
    "enhancedImageUrl": "...", 
    "gradCamUrl": "..." 
  }
}
```

## 5. Error Response Schema
For unhandled exceptions or invalid formats:
```json
{
  "success": false,
  "error": {
    "code": "IMAGE_INVALID",
    "userMessage": "The uploaded file is not a valid image format."
  }
}
```

## 6. Image Transport Strategy
Since MATLAB will generate new image derivatives (Enhanced Image, Grad-CAM heatmap):
- **Option A (Base64):** MATLAB returns `data:image/jpeg;base64,...` strings directly in the JSON response payload. (Simplest for stateless architecture, but heavy payload).
- **Option B (File Storage):** MATLAB writes to a cloud bucket (e.g., AWS S3) or local temp dir, and returns accessible URL strings. (Recommended for production).

## 7. Grad-CAM Transport Strategy
Currently, the UI uses CSS radial gradients over the original image for demonstration. The MATLAB backend must return an actual Grad-CAM heatmap.
- The UI expects a single flattened image (original image blended with the heatmap), OR a transparent heatmap overlay.
- It will be provided to the UI via the `gradCamUrl` property in the response.

## 8. Quality-Gate Behavior
- If MATLAB determines the image is `UNGRADABLE`, it MUST omit `predictedLevel`, `confidence`, `referralStatus`, and `gradCamUrl` from the response.
- The UI relies on `qualityStatus === 'UNGRADABLE'` to automatically render the "Recapture Recommended" block and hide the AI prediction columns.

## 9. Ungradable Behavior
Example Response for Ungradable:
```json
{
  "success": true,
  "data": {
    "screeningId": "SCR-2026-0002",
    "qualityStatus": "UNGRADABLE",
    "qualityDetail": {
      "focusStatus": "Severely Blurred",
      "illuminationStatus": "Poor"
    }
    // No AI prediction fields included
  }
}
```

## 10. AI/Clinical-Review Separation
The MATLAB backend **only** deals with AI Prediction. It has zero knowledge of the Clinical Review. The UI and the frontend service layer guarantee that the AI prediction (Layer 1) remains immutable in the database/store, while Human Overrides (Layer 3) are tracked completely separately via the `ClinicalReviewSubmission` schema. MATLAB never overwrites a clinician's grade, and a clinician never overwrites MATLAB's original output.

## 11. Environment Variables Required
To support the transition without UI changes, `netramitra-frontend/.env` will need:
```
MATLAB_API_URL=http://localhost:9900/api/analyze
MATLAB_API_KEY=your_secure_key_here
```

## 12. Expected HTTP Endpoints
If writing an intermediate Next.js API route (`src/app/api/screening/route.ts`), it will act as a proxy:
`Client UI` ➝ `Next.js Proxy (/api/screening)` ➝ `MATLAB Server`

## 13. Authentication Placeholder
The MATLAB server should expect an `Authorization: Bearer <MATLAB_API_KEY>` header. The Next.js API route will securely inject this secret header so it never exposes the key to the public React client.

## 14. Mock → MATLAB Service Replacement Strategy
1. Create `MatlabScreeningService.ts` implementing `IScreeningService`.
2. For `processScreening`, use standard `fetch()` to `MATLAB_API_URL` passing the `FormData`.
3. Map the MATLAB JSON response to the `ScreeningResult` interface.
4. Swap the export in `src/services/screeningService.ts` from `MockScreeningService` to `MatlabScreeningService`.
5. The UI will instantly reflect real predictions with zero component refactoring required.
