import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.openapi.utils import get_openapi
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from routes.analyse import router as analyse_router


load_dotenv(dotenv_path=Path(__file__).resolve().parents[1] / ".env")

app = FastAPI(
    title="Kisan Vision Application",
    description="AI powered crop disease detection using Gemini Vision. Upload an image of your crop and get instant results on the health of your crops. This application leverages the power of Gemini Vision to provide accurate and efficient disease detection, helping farmers and agricultural professionals make informed decisions.",
    version="1.0.0",
)

cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "NETRA_CORS_ORIGINS",
        "http://localhost:5500,http://127.0.0.1:5500,http://localhost:8000,http://127.0.0.1:8000,https://jitendradew009.github.io,https://kisan-vision-1.onrender.com",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )
    for schema in openapi_schema.get("components", {}).get("schemas", {}).values():
        for field in schema.get("properties", {}).values():
            file_schemas = [field]
            if "items" in field:
                file_schemas.append(field["items"])
            for file_schema in file_schemas:
                if file_schema.pop("contentMediaType", None):
                    file_schema["format"] = "binary"

    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi


@app.get("/")
async def read_root():
    return {
        "app": "Kisan Vision Application",
        "Version": "1.0.0",
        "endpoints": {
            "POST /analyze": "Upload an image of your crop to get disease detection results.",
            "POST /analyze/batch": "Upload multiple images of your crops to get batch disease detection results.",
            "GET /analyses": "Retrieve a list of all analyses performed, including their results and timestamps.",
            "GET /analyses/{analysis_id}": "Retrieve the results of a specific analysis by its ID.",
        
        }

    }   

app.include_router(analyse_router)     