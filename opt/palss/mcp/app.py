import json
import os
import sys
from typing import Any, Dict, Generator

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse


def require_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        print(f"FATAL: missing required env var: {name}", file=sys.stderr)
        sys.exit(1)
    return value


SUPABASE_URL = require_env("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = require_env("SUPABASE_SERVICE_ROLE_KEY")

app = FastAPI()


def tool_health() -> str:
    return "ok"


def tool_echo(text: str) -> str:
    return text


def tool_supabase_placeholder(payload: Dict[str, Any]) -> Dict[str, Any]:
    # TODO: Replace this with real Supabase integration.
    return {"status": "not_implemented", "received": payload}


TOOLS = {
    "health": tool_health,
    "echo": tool_echo,
    "supabase_placeholder": tool_supabase_placeholder,
}


def stream_json(payload: Dict[str, Any]) -> Generator[bytes, None, None]:
    # Streamable HTTP: emit a single JSON line for now.
    yield (json.dumps(payload) + "\n").encode("utf-8")


@app.post("/mcp")
async def mcp_endpoint(request: Request):
    body = await request.json()
    tool = body.get("tool")
    args = body.get("args", {})

    if tool not in TOOLS:
        raise HTTPException(status_code=400, detail=f"unknown tool: {tool}")

    handler = TOOLS[tool]

    try:
        if tool == "echo":
            result = handler(args.get("text", ""))
        elif tool == "health":
            result = handler()
        else:
            result = handler(args)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return StreamingResponse(
        stream_json({"ok": True, "tool": tool, "result": result}),
        media_type="application/x-ndjson",
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
