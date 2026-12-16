import base64
import json
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from starlette.concurrency import run_in_threadpool

load_dotenv(dotenv_path=Path(__file__).resolve().parents[2] / ".env")

client = genai.Client()

CROP_ANALYSIS_PROMPT ="""
You are an expert agricultural scientist specializing in crop analysis.
 Your task is to analyze the provided image of a crop and provide a detailed assessment of its health, growth stage, and any potential issues or diseases that may be present.
Return only a valid JSON object with these fields:
{
  "crop_detected": "Name of the crop detected",
  "overall_assessment": "A brief, plain-language summary of the crop's visible condition",
  "growth_stage": "Visible growth stage, or state that it cannot be determined from this photo",
  "observations": ["Specific visible signs that support the assessment"],
  "severity_of_disease": "None, Mild, Moderate, or Severe",
  "diseases": [
    {
      "name": "Disease name",
      "confidence": 90,
      "description": "Symptoms visible in the image"
    }
  ],
  "treatments": [
    {
      "name": "Recommended treatment",
      "treatment_type": "Chemical, Biological, or Cultural",
      "instruction": "Treatment instructions",
      "urgency": "Immediate, Within a week, or Within a month"
    }
  ],
  "recommendations": ["A practical, safe next step based on the visible condition"]
}
Always provide a concise overall assessment, growth stage, up to 3 visible observations, and 1-3 practical recommendations, including when no disease is visible. Keep the assessment under 30 words and each observation or recommendation to one short sentence. Keep disease descriptions and treatment instructions concise. Do not invent disease symptoms or recommend disease treatment when the photo does not support a diagnosis. If the photo is unclear or the crop cannot be identified, say so and recommend taking a clearer photo or asking a local agricultural expert. Keep disease-specific treatments in the treatments array; recommendations should be safe general care or monitoring steps.
"""

CROP_ANALYSIS_SCHEMA = {
    "type": "object",
    "properties": {
        "crop_detected": {"type": "string"},
        "overall_assessment": {"type": "string"},
        "growth_stage": {"type": "string"},
        "observations": {
            "type": "array",
            "items": {"type": "string"},
        },
        "severity_of_disease": {"type": "string"},
        "diseases": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "confidence": {"type": "integer"},
                    "description": {"type": "string"},
                },
                "required": ["name", "confidence", "description"],
            },
        },
        "treatments": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "treatment_type": {"type": "string"},
                    "instruction": {"type": "string"},
                    "urgency": {"type": "string"},
                },
                "required": ["name", "treatment_type", "instruction", "urgency"],
            },
        },
        "recommendations": {
            "type": "array",
            "items": {"type": "string"},
        },
    },
    "required": [
        "crop_detected",
        "overall_assessment",
        "growth_stage",
        "observations",
        "severity_of_disease",
        "diseases",
        "treatments",
        "recommendations",
    ],
}


async def analyse_image(image_content: bytes, content_type: str, language: str = "English"):
    """Analyse the image using Google GenAI API and return the analysis result."""

    response_language = "Hindi in Devanagari script" if language == "Hindi" else "English"
    interaction = await run_in_threadpool(
        client.interactions.create,
        model="gemini-3.5-flash",
        input=[
            {
                "type": "text",
                "text": (
                    f"{CROP_ANALYSIS_PROMPT}\n"
                    f"The requested response language is {response_language}. Write every value for the farmer "
                    "in that language only; do not mix English and Hindi or provide bilingual text. "
                    "Keep JSON field names exactly as specified in English. Latin scientific names may remain Latin. "
                    "The confidence field must be an integer from 0 to 100. "
                    "Translate severity, urgency, and treatment type values into the requested language."
                ),
            },
            {
                "type": "image",
                "data": base64.b64encode(image_content).decode("utf-8"),
                "mime_type": content_type,
            },
        ],
        response_format={
            "type": "text",
            "mime_type": "application/json",
            "schema": CROP_ANALYSIS_SCHEMA,
        },
    )
    output_text = interaction.output_text
    if not output_text or not output_text.strip():
        raise ValueError("Gemini returned an empty analysis response.")

    try:
        return json.loads(output_text)
    except json.JSONDecodeError as exc:
        raise ValueError("Gemini returned an invalid JSON analysis response.") from exc