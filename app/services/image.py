import io
import os

from PIL import Image


ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png"]
MAX_IMAGE_DIMENSION = 2048  

def validate_image(content: bytes, content_type: str) -> dict:
    """
    Validate the uploaded image content and its content type.
    """

    # Check if the content type is allowed

    if not content_type.startswith("image/"):
        raise False
    
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise False

    size_mb = len(content) / (1024 * 1024)

    if size_mb > 15: # Limit the image size to 15 MB
        raise False

    image = Image.open(io.BytesIO(content))
    width, height = image.size

    return {
        "is_valid": True,
        "width": width,
        "height": height,
        "size_mb": size_mb,
        "message": "Image is valid."
    }

def resize_image_if_needed(content: bytes) -> bytes:
    """
    Resize the image if its dimensions exceed the maximum allowed size.
    """
    image = Image.open(io.BytesIO(content))
    width, height = image.size

    if width <= MAX_IMAGE_DIMENSION and height <= MAX_IMAGE_DIMENSION:
        return content  # Return the original content if resizing is not needed
    if width > height:
        new_width = MAX_IMAGE_DIMENSION
        new_height = int((MAX_IMAGE_DIMENSION / width) * height)
    else:
        new_height = MAX_IMAGE_DIMENSION
        new_width = int((MAX_IMAGE_DIMENSION / height) * width)
    resized_image = image.resize((new_width, new_height), Image.Resampling.LANCZOS)
    
    output = io.BytesIO()
    
    resized_image.save(output, format=image.format)
    return output.getvalue()

def save_image(content: bytes, upload_path: str, filename:str) -> str:
    """"save the image to disk"""
    os.makedirs(upload_path, exist_ok=True)
    file_path = os.path.join(upload_path, filename)

    with open(file_path, "wb") as f:
        f.write(content)
    return file_path