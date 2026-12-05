"""
Consistent API exception handling that prevents leaking internal tracebacks.
"""

import logging

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import status
from rest_framework.exceptions import ValidationError as DRFValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    if isinstance(exc, DjangoValidationError):
        detail = exc.message_dict if hasattr(exc, "message_dict") else exc.messages
        exc = DRFValidationError(detail=detail)

    response = exception_handler(exc, context)
    if response is None:
        logger.exception("Unhandled API exception", exc_info=exc)
        return Response(
            {
                "detail": "An unexpected server error occurred. Please try again later.",
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if isinstance(response.data, dict) and "detail" not in response.data:
        first_error = None
        for val in response.data.values():
            if isinstance(val, list) and val:
                first_error = str(val[0])
                break
            elif isinstance(val, str):
                first_error = val
                break
        response.data = {
            "detail": first_error or "Please check the submitted fields.",
            "errors": response.data,
        }

    return response
