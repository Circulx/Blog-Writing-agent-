import json

with open("d:/Research/main_research_agent.ipynb", "r", encoding="utf-8") as f:
    nb = json.load(f)

for cell in nb["cells"]:
    if cell["cell_type"] == "code":
        source = "".join(cell["source"])
        if "llama-3.3-70b-versatile" in source:
            new_source = source.replace("llama-3.3-70b-versatile", "meta-llama/llama-4-scout-17b-16e-instruct")
            lines = new_source.split("\n")
            new_lines = [line + "\n" for line in lines[:-1]]
            if lines[-1]:
                new_lines.append(lines[-1])
            cell["source"] = new_lines

with open("d:/Research/main_research_agent.ipynb", "w", encoding="utf-8") as f:
    json.dump(nb, f, indent=1)

print("Done - switched to llama-4-scout")
