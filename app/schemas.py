from typing import Literal

from pydantic import BaseModel, Field, field_validator


class GenerateBriefRequest(BaseModel):
    @field_validator("request_text")
    @classmethod
    def request_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Project request cannot be blank.")
        return value

    request_text: str = Field(
        min_length=20,
        max_length=12000,
        description="The client's original project request, copied verbatim.",
    )


class ConfirmedRequirement(BaseModel):
    requirement: str = Field(description="A requirement explicitly stated by the client.")
    source_quote: str = Field(description="An exact short quote from the original request supporting this requirement.")


class UnclearItem(BaseModel):
    phrase: str = Field(description="The exact ambiguous phrase from the client's request.")
    why_unclear: str = Field(description="What is ambiguous or open to interpretation.")
    clarification_needed: str = Field(description="What must be clarified before implementation.")


class MissingDecision(BaseModel):
    decision: str = Field(description="A project decision not specified in the request.")
    why_it_matters: str = Field(description="Why this decision affects scope, cost, timeline, or implementation.")
    suggested_options: list[str] = Field(default_factory=list, description="Neutral options to discuss; do not present these as client decisions.")


class Deliverable(BaseModel):
    item: str = Field(description="A possible project deliverable.")
    classification: Literal["explicit", "proposed"] = Field(description="Use explicit only when directly requested; otherwise use proposed.")
    basis: str = Field(description="Exact source quote for explicit deliverables, or explain why this is only a proposal.")


class ClientQuestion(BaseModel):
    question: str = Field(description="A concise question to ask the client.")
    related_gap: str = Field(description="The unclear item or missing decision this question addresses.")
    priority: Literal["high", "medium", "low"] = Field(description="Priority of the client question.")


class BriefResponse(BaseModel):
    project_title: str = Field(description="A short neutral working title. Do not invent a brand name.")
    project_summary: str = Field(description="A concise summary that does not add unstated commitments.")
    original_request: str = Field(description="Return the client's original request exactly, without rewriting it.")
    confirmed_requirements: list[ConfirmedRequirement]
    unclear_items: list[UnclearItem]
    missing_decisions: list[MissingDecision]
    deliverables: list[Deliverable]
    client_questions: list[ClientQuestion]
    caution_notes: list[str] = Field(default_factory=list, description="Important scope risks or limitations, if any.")
