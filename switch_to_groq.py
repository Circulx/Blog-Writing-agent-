import json

NEW_LLM_CELL = [
    "import os\n",
    "from dotenv import load_dotenv\n",
    "from langchain_openai import ChatOpenAI\n",
    "\n",
    "load_dotenv()\n",
    "\n",
    "# Using Groq API - generous free tier (30 RPM, 14400 RPD)\n",
    "# Get a free key at https://console.groq.com/\n",
    "llm = ChatOpenAI(\n",
    '    base_url="https://api.groq.com/openai/v1",\n',
    '    api_key=os.environ.get("GROQ_API_KEY"),\n',
    '    model="llama-3.3-70b-versatile",\n',
    "    timeout=120,\n",
    "    max_retries=5\n",
    ")\n",
]

NEW_IMPORTS = [
    "from __future__ import annotations\n",
    "\n",
    "import operator\n",
    "from pathlib import Path\n",
    "from typing import TypedDict, List, Optional, Literal, Annotated\n",
    "\n",
    "from pydantic import BaseModel, Field\n",
    "\n",
    "from langgraph.graph import StateGraph, START, END\n",
    "from langgraph.types import Send\n",
    "\n",
    "from langchain_openai import ChatOpenAI\n",
    "from langchain_core.messages import SystemMessage, HumanMessage\n",
    "from langchain_community.tools.tavily_search import TavilySearchResults",
]

with open("d:/Research/main_research_agent.ipynb", "r", encoding="utf-8") as f:
    nb = json.load(f)

for cell in nb["cells"]:
    if cell["cell_type"] == "code":
        source = "".join(cell["source"])
        # Fix the LLM init cell
        if "ChatGoogleGenerativeAI(" in source and "load_dotenv()" in source:
            cell["source"] = NEW_LLM_CELL
        # Fix the imports cell
        if "from langchain_google_genai" in source and "from langchain_core.messages" in source:
            cell["source"] = NEW_IMPORTS

with open("d:/Research/main_research_agent.ipynb", "w", encoding="utf-8") as f:
    json.dump(nb, f, indent=1)

print("Done - switched to Groq")
