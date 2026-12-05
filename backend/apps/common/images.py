"""
Secure image validation, metadata stripping, resizing, and safe filename generation.
"""

from io import BytesIO
import os
import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.utils.deconstruct import deconstructible
from PIL import Image, ImageOps, UnidentifiedImageError

FORMAT_TO_EXT = {
    "JPEG": "jpg",
    "PNG": "png",
    "WEBP": "webp",
}


def validate_and_process_image(
    uploaded_file,
    max_dimension: int = settings.MAX_IMAGE_DIMENSION,
) -> ContentFile:
    """
    Validates file size, MIME/content via Pillow, strips metadata,
    resizes oversized images, compresses, and returns a ContentFile
    with a safe UUID filename.
    """
    if uploaded_file is None:
        return None

    max_size = settings.MAX_IMAGE_UPLOAD_SIZE_BYTES
    if uploaded_file.size > max_size:
        raise ValidationError(
            f"The uploaded image exceeds the allowed size ({max_size // 1024} KB)."
        )

    # Reject banned extensions immediately before opening
    _, ext = os.path.splitext(getattr(uploaded_file, "name", "") or "")
    if ext and ext.lower() not in settings.ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            "Unsupported image format. Only JPG, PNG, and WebP images are allowed."
        )

    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img.verify()

        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img_format = (img.format or "").upper()
            if img_format not in settings.ALLOWED_IMAGE_FORMATS:
                raise ValidationError(
                    "Unsupported image format. Only JPG, PNG, and WebP images are allowed."
                )

            # Apply EXIF orientation cleanly, then build a clean image without metadata
            transposed = ImageOps.exif_transpose(img)
            if img_format == "JPEG" and transposed.mode not in ("RGB", "L"):
                clean_img = transposed.convert("RGB")
            elif img_format in ("PNG", "WEBP") and transposed.mode == "P":
                clean_img = transposed.convert("RGBA")
            else:
                clean_img = transposed.copy()

            clean_img.thumbnail((max_dimension, max_dimension), Image.Resampling.LANCZOS)

            output = BytesIO()
            save_kwargs = {"optimize": True}
            if img_format in ("JPEG", "WEBP"):
                save_kwargs["quality"] = 85

            clean_img.save(output, format=img_format, **save_kwargs)

            # Ensure compressed output also stays within 500 KB
            if output.tell() > max_size and img_format in ("JPEG", "WEBP"):
                output = BytesIO()
                clean_img.save(output, format=img_format, quality=70, optimize=True)

            if output.tell() > max_size:
                raise ValidationError(
                    f"The processed image exceeds the allowed size ({max_size // 1024} KB)."
                )

            output.seek(0)
            safe_ext = FORMAT_TO_EXT[img_format]
            safe_name = f"{uuid.uuid4().hex}.{safe_ext}"
            return ContentFile(output.read(), name=safe_name)

    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise ValidationError(
            "Invalid or corrupted image file. Please upload a valid JPG, PNG, or WebP image."
        ) from exc


@deconstructible
class StudentUploadPath:
    """
    Deconstructible upload_to callable scoped by student user ID.
    """

    def __init__(self, subdir: str):
        self.subdir = subdir

    def __call__(self, instance, filename):
        user_id = getattr(instance, "user_id", None)
        if user_id is None and hasattr(instance, "student"):
            user_id = instance.student.user_id
        ext = os.path.splitext(filename)[1].lower() or ".jpg"
        if ext not in settings.ALLOWED_IMAGE_EXTENSIONS:
            ext = ".jpg"
        return f"uploads/students/{user_id}/{self.subdir}/{uuid.uuid4().hex}{ext}"


student_upload_path = StudentUploadPath
