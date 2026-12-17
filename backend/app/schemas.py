"""Request and response models for the API."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

MatchType = Literal["contains", "startsWith", "exact"]
ActionType = Literal["highlight", "tooltip"]

HEX_COLOR = re.compile(r"^#[0-9a-fA-F]{6}$")


class RuleCreate(BaseModel):
    keyword: str = Field(max_length=100)
    match_type: MatchType
    action_type: ActionType
    color: str | None = None
    label: str | None = Field(default=None, max_length=50)

    @field_validator("keyword")
    @classmethod
    def keyword_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Keyword cannot be empty.")
        return value

    @model_validator(mode="after")
    def action_has_its_value(self) -> "RuleCreate":
        # A highlight rule needs a color, a tooltip rule needs a label.
        # The field that does not belong to the action is cleared.
        if self.action_type == "highlight":
            if not self.color or not HEX_COLOR.match(self.color):
                raise ValueError("A highlight rule needs a color like #ff0000.")
            self.color = self.color.lower()
            self.label = None
        else:
            label = (self.label or "").strip()
            if not label:
                raise ValueError("A tooltip rule needs a label.")
            self.label = label
            self.color = None
        return self


class Rule(BaseModel):
    id: int
    keyword: str
    match_type: MatchType
    action_type: ActionType
    color: str | None
    label: str | None
    created_at: str


class ProcessRequest(BaseModel):
    text: str = Field(max_length=20000)


class Segment(BaseModel):
    """A piece of the input text and the rules that apply to it."""

    text: str
    rule_ids: list[int]
    color: str | None
    labels: list[str]
    end_labels: list[str]


class MatchedRule(BaseModel):
    rule_id: int
    count: int


class ProcessResponse(BaseModel):
    segments: list[Segment]
    matched_rules: list[MatchedRule]
