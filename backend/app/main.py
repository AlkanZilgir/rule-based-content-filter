"""HTTP API: store rules and process text with them."""

from contextlib import asynccontextmanager

from fastapi import FastAPI

from . import database
from .processor import process_text
from .schemas import ProcessRequest, ProcessResponse, Rule, RuleCreate


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.init_db()
    yield


app = FastAPI(title="Rule-Based Content Filter", lifespan=lifespan)


@app.get("/api/rules", response_model=list[Rule])
def get_rules():
    return database.list_rules()


@app.post("/api/rules", response_model=Rule, status_code=201)
def create_rule(rule: RuleCreate):
    return database.create_rule(
        keyword=rule.keyword,
        match_type=rule.match_type,
        action_type=rule.action_type,
        color=rule.color,
        label=rule.label,
    )


@app.post("/api/process", response_model=ProcessResponse)
def process(request: ProcessRequest):
    rules = database.list_rules()
    return process_text(request.text, rules)
