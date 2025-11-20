from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import torch
from PIL import Image
import joblib
import open_clip

app = FastAPI()

# CORS (allow your frontend to talk to backend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load CLIP model
device = "cuda" if torch.cuda.is_available() else "cpu"
model_name = "ViT-B-32"
clip_model, preprocess, _ = open_clip.create_model_and_transforms(
    model_name, pretrained="openai"
)
clip_model = clip_model.to(device).eval()

# Load ML model
xgb_model = joblib.load("model.pkl")

@app.post("/predict")
async def predict(image: UploadFile = File(...), text: str = Form(...)):
    # Read and preprocess image
    img = Image.open(image.file)
    image_tensor = preprocess(img).unsqueeze(0).to(device)

    with torch.no_grad():
        # Image features
        img_feat = clip_model.encode_image(image_tensor)
        img_feat /= img_feat.norm(dim=-1, keepdim=True)

        # Text features
        tokens = open_clip.tokenize([text]).to(device)
        txt_feat = clip_model.encode_text(tokens)
        txt_feat /= txt_feat.norm(dim=-1, keepdim=True)

    # Combine
    combined = np.concatenate(
        [img_feat.cpu().numpy(), txt_feat.cpu().numpy()], axis=1
    )

    # Predict
    pred = xgb_model.predict(combined)[0]

    return {"prediction": str(pred)}
