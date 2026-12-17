
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from database.connection import Base, engine

from models.user import User
from models.weight import WeightRecord

from routers import auth, weight


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Weight Loss Management System"
)


# Static files
app.mount(
    "/static",
    StaticFiles(directory="static"),
    name="static"
)


# Jinja2 templates
templates = Jinja2Templates(
    directory="templates"
)


# Register API routers
app.include_router(auth.router)
app.include_router(weight.router)


# Home page
@app.get("/")
def home(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="login.html",
        context={}
    )


# Signup page
@app.get("/signup-page")
def signup_page(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="signup.html",
        context={}
    )


# Dashboard page
@app.get("/dashboard")
def dashboard(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context={}
    )


@app.get("/add-weight-page")
def add_weight_page(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="add_weight.html",
        context={}
    )


@app.get("/weight-history-page")
def weight_history_page(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="weight_history.html",
        context={}
    )
