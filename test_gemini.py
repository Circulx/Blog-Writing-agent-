import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()

try:
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", api_key=os.environ.get("GEMINI_API_KEY"))
    res = llm.invoke("Hello")
    print("Success:", res)
except Exception as e:
    import traceback
    traceback.print_exc()
