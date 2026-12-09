import pytest
from pydantic import ValidationError

from app.schemas import GenerateBriefRequest


def test_request_accepts_valid_text():
    payload = GenerateBriefRequest(request_text="Build a simple website for my local bakery with an online menu.")
    assert payload.request_text.startswith("Build a simple website")


def test_request_rejects_too_short_text():
    with pytest.raises(ValidationError):
        GenerateBriefRequest(request_text="Too short")
