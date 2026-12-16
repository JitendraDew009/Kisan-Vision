from typing import Literal
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
import uuid
from services.image import resize_image_if_needed, validate_image, save_image
from services.vision import analyse_image as vision_analyse_image
router = APIRouter(
    prefix="/analyse",
    tags=["Analyse"],
)

async def process_single_image(file: UploadFile, language: Literal["English", "Hindi"]):
    """"process a single image for disease detection. This is a placeholder function and should be replaced with actual image processing logic."""

    content_type = file.content_type
    if content_type is None or not content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload an image.")

    content = await file.read()
    validation = validate_image(content, content_type)
    if not validation["is_valid"]:
        raise HTTPException(status_code=400, detail=validation["message"])

    processed = resize_image_if_needed(content)

    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    unique_filename = f"{uuid.uuid4()}.{ext}"

    save_image(processed, "uploads", unique_filename)
    result = await vision_analyse_image(processed, content_type, language)
    return result

@router.post("/batch")
async def analyze_images(
    files: list[UploadFile] = File(...),
    language: Literal["English", "Hindi"] = Form("English"),
):
    """
    Endpoint to analyze multiple images of crops for disease detection.
    Accepts a list of image files and returns the analysis results for each.
    """
    results = []
    for file in files:
        if file.content_type is None or not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail=f"Invalid file type for {file.filename}. Please upload an image.")
        try:
            result = await process_single_image(file, language)
            results.append({
                "filename": file.filename,
                "content_type": file.content_type,
                "analysis_result": result,
            })
        except ValueError as exc:
            raise HTTPException(status_code=502, detail=f"Error processing {file.filename}: {str(exc)}") from exc

    return results


@router.post("/")
async def analyze_image(
    file: UploadFile = File(...),
    language: Literal["English", "Hindi"] = Form("English"),
):
    """
    Endpoint to analyze a single image of a crop for disease detection.
    Accepts an image file and returns the analysis results.
    """
    if file.content_type is None or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload an image.")
    # Here you would add the logic to process the image and perform disease detection.  
    try:
        result = await process_single_image(file, language)
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {
        "filename": file.filename,
        "content_type": file.content_type,
        "analysis_result": result,
    }
