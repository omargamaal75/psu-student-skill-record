"""
Development settings for PSU Student Skill Record.
"""

from .base import *  # noqa: F401, F403

DEBUG = env_bool("DEBUG", True)

# Explicitly documented temporary SQLite fallback for environments where PostgreSQL is not yet running.
if env_bool("USE_SQLITE_FALLBACK", False):
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }
