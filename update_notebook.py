import json

with open("d:/Research/main_research_agent.ipynb", "r", encoding="utf-8") as f:
    notebook = json.load(f)

for cell in notebook["cells"]:
    if cell["cell_type"] == "code":
        source = cell["source"]
        # Update imports
        for i in range(len(source)):
            if "from langchain_openai import ChatOpenAI" in source[i]:
                source[i] = source[i].replace("from langchain_openai import ChatOpenAI", "from langchain_google_genai import ChatGoogleGenerativeAI")
        
        # Update LLM initialization
        source_text = "".join(source)
        if "ChatOpenAI(" in source_text and "models.inference.ai.azure.com" in source_text:
            new_source_text = """import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()

# Using Google Gemini API for large context window
llm = ChatGoogleGenerativeAI(
    model="gemini-1.5-flash",
    timeout=120,
    max_retries=5
)
"""
            # convert string to list of lines with newlines
            lines = new_source_text.split('\n')
            new_source = [line + '\n' for line in lines[:-1]]
            if lines[-1]:
                new_source.append(lines[-1])
            cell["source"] = new_source

with open("d:/Research/main_research_agent.ipynb", "w", encoding="utf-8") as f:
    json.dump(notebook, f, indent=1)
