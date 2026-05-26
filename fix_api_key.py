import json

with open("d:/Research/main_research_agent.ipynb", "r", encoding="utf-8") as f:
    notebook = json.load(f)

for cell in notebook["cells"]:
    if cell["cell_type"] == "code":
        source_text = "".join(cell["source"])
        if "ChatGoogleGenerativeAI(" in source_text:
            new_source_text = source_text.replace(
                "model=\"gemini-2.5-flash\",",
                "model=\"gemini-2.5-flash\",\n    api_key=os.environ.get(\"GEMINI_API_KEY\"),"
            )
            
            lines = new_source_text.split('\n')
            new_source = [line + '\n' for line in lines[:-1]]
            if lines[-1]:
                new_source.append(lines[-1])
            cell["source"] = new_source

with open("d:/Research/main_research_agent.ipynb", "w", encoding="utf-8") as f:
    json.dump(notebook, f, indent=1)
