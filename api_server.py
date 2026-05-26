"""
FastAPI backend that wraps the LangGraph Blog Writer Agent.
Provides REST endpoints + SSE streaming for the React frontend.
"""
from __future__ import annotations

import json
import os
import re
import zipfile
from datetime import date
from io import BytesIO
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse, Response
from pydantic import BaseModel

from bwa_backend import app as graph_app

# ──────────────────────────────────────────────
# FastAPI app
# ──────────────────────────────────────────────
api = FastAPI(title="Blog Writer Agent API")

api.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

IMAGES_DIR = Path("images")
CWD = Path(".")


# ──────────────────────────────────────────────
# Request / Response models
# ──────────────────────────────────────────────
class GenerateRequest(BaseModel):
    topic: str
    as_of: str  # ISO date string


class BlogListItem(BaseModel):
    filename: str
    title: str
    modified_at: str


# ──────────────────────────────────────────────
# Helpers
# ──────────────────────────────────────────────
def _safe_slug(title: str) -> str:
    s = title.strip().lower()
    s = re.sub(r"[^a-z0-9 _-]+", "", s)
    s = re.sub(r"\s+", "_", s).strip("_")
    return s or "blog"


def _extract_title(md: str, fallback: str) -> str:
    for line in md.splitlines():
        if line.startswith("# "):
            t = line[2:].strip()
            return t or fallback
    return fallback


def _serialize(obj: Any) -> Any:
    """Make arbitrary objects JSON-serializable."""
    if hasattr(obj, "model_dump"):
        return obj.model_dump()
    if hasattr(obj, "__dict__"):
        return obj.__dict__
    return str(obj)


def _make_serializable(data: Any) -> Any:
    """Recursively make data JSON-safe."""
    if isinstance(data, dict):
        return {k: _make_serializable(v) for k, v in data.items()}
    if isinstance(data, list):
        return [_make_serializable(item) for item in data]
    if isinstance(data, tuple):
        return [_make_serializable(item) for item in data]
    if hasattr(data, "model_dump"):
        return data.model_dump()
    if isinstance(data, (str, int, float, bool, type(None))):
        return data
    return str(data)


# ──────────────────────────────────────────────
# Endpoints
# ──────────────────────────────────────────────
@api.post("/api/generate")
async def generate_blog(req: GenerateRequest):
    """
    Runs the LangGraph blog writer and streams SSE events.
    """
    inputs: Dict[str, Any] = {
        "topic": req.topic.strip(),
        "mode": "",
        "needs_research": False,
        "queries": [],
        "evidence": [],
        "plan": None,
        "as_of": req.as_of,
        "recency_days": 7,
        "sections": [],
        "merged_md": "",
        "md_with_placeholders": "",
        "image_specs": [],
        "final": "",
    }

    def event_stream():
        try:
            last_node = None
            for step in graph_app.stream(inputs, stream_mode="updates"):
                node_name = None
                if isinstance(step, dict) and len(step) == 1:
                    key = next(iter(step.keys()))
                    if isinstance(step[key], dict):
                        node_name = key

                if node_name and node_name != last_node:
                    last_node = node_name
                    yield f"data: {json.dumps({'type': 'node', 'node': node_name})}\n\n"

                safe_step = _make_serializable(step)
                yield f"data: {json.dumps({'type': 'progress', 'data': safe_step})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
            return

        # Final invoke to get complete state
        try:
            final_state = graph_app.invoke(inputs)
            safe_final = _make_serializable(final_state)
            yield f"data: {json.dumps({'type': 'complete', 'data': safe_final})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@api.get("/api/blogs")
async def list_blogs():
    """List past .md blog files, newest first."""
    files = [p for p in CWD.glob("*.md") if p.is_file() and p.name != "README.md"]
    files.sort(key=lambda p: p.stat().st_mtime, reverse=True)

    result: List[dict] = []
    for p in files[:50]:
        try:
            md = p.read_text(encoding="utf-8", errors="replace")
            title = _extract_title(md, p.stem)
        except Exception:
            title = p.stem
        result.append({
            "filename": p.name,
            "title": title,
            "modified_at": str(p.stat().st_mtime),
        })
    return result


@api.get("/api/blogs/{filename}")
async def get_blog(filename: str):
    """Read a specific .md blog file."""
    filepath = CWD / filename
    if not filepath.exists() or not filepath.is_file():
        raise HTTPException(status_code=404, detail="Blog not found")
    md = filepath.read_text(encoding="utf-8", errors="replace")
    title = _extract_title(md, filepath.stem)
    return {"filename": filename, "title": title, "content": md}


@api.get("/api/images")
async def list_images():
    """List image files in images/ directory."""
    if not IMAGES_DIR.exists():
        return []
    files = [p.name for p in IMAGES_DIR.iterdir() if p.is_file()]
    files.sort()
    return files


@api.get("/api/images/{filename}")
async def get_image(filename: str):
    """Serve an image file."""
    filepath = IMAGES_DIR / filename
    if not filepath.exists() or not filepath.is_file():
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(str(filepath))


@api.get("/api/download/bundle/{blog_filename}")
async def download_bundle(blog_filename: str):
    """Download a zip bundle of the blog markdown + images."""
    filepath = CWD / blog_filename
    if not filepath.exists():
        raise HTTPException(status_code=404, detail="Blog not found")

    md_text = filepath.read_text(encoding="utf-8", errors="replace")
    buf = BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr(blog_filename, md_text.encode("utf-8"))
        if IMAGES_DIR.exists() and IMAGES_DIR.is_dir():
            for p in IMAGES_DIR.rglob("*"):
                if p.is_file():
                    z.write(p, arcname=str(p))
    buf.seek(0)

    return Response(
        content=buf.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{_safe_slug(blog_filename)}_bundle.zip"'},
    )


@api.get("/api/download/images")
async def download_images_zip():
    """Download all images as a zip."""
    if not IMAGES_DIR.exists():
        raise HTTPException(status_code=404, detail="No images directory")

    buf = BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for p in IMAGES_DIR.rglob("*"):
            if p.is_file():
                z.write(p, arcname=p.name)
    buf.seek(0)

    return Response(
        content=buf.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="images.zip"'},
    )


# ──────────────────────────────────────────────
# Run
# ──────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(api, host="0.0.0.0", port=8000)
