from fastapi import FastAPI

app = FastAPI(title="ShikshaSetu API")

@app.get("/")
def home():
    return {"message": "ShikshaSetu Backend Running 🚀"}