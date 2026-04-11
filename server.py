from fastapi import FastAPI
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI()


with open("ravens.webp", "rb") as favicon_reader:
    favicon = favicon_reader.read()


@app.get(
    "/favicon.ico",
    responses={200: {"content": {"image/png": {}}}},
    response_class=Response,
)
def get_favicon():
    return Response(content=favicon, media_type="image/png")


class Programs:
    folder: str

    def __init__(self, folder: str):
        self.folder = folder

    def store_program(self, prog_name: str, program: str) -> None:
        with open(f"{self.folder}/{prog_name}", "w") as prog_f:
            prog_f.write(program)

    def load_program(self, prog_name: str) -> str:
        with open(f"{self.folder}/{prog_name}", "a+") as prog_f:
            prog_f.seek(0)
            return prog_f.read()


programs = Programs("programs_folder")


class LoadProgramBody(BaseModel):
    program_name: str


@app.post("/api/load-program")
async def load_program(body: LoadProgramBody):
    program = programs.load_program(body.program_name)
    return {"program": program}


class StoreProgramBody(BaseModel):
    program_name: str
    program_contents: str


@app.post("/api/store-program")
async def store_program(body: StoreProgramBody):
    programs.store_program(body.program_name, body.program_contents)
    return {"result": "ok"}


app.mount("/", StaticFiles(directory="ui/dist", html=True), name="ui")
