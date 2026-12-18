"""Vercel serverless entrypoint importing the FastAPI application."""

from app.main import app

__all__ = ["app"]
