from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from config.auth_connection import init_auth_db
from middleware.audit import AuditLogMiddleware
from routes import alerts, attendance, auth, bootstrap, departments, employees, payroll, positions, reports, salaries

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_auth_db()
    yield

app = FastAPI(title="Employee Management API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"], # Cho phép React truy cập
    allow_credentials=True,
    allow_methods=["*"], # Cho phép tất cả các phương thức (GET, POST,...)
    allow_headers=["*"], # Cho phép tất cả các loại header
)

app.add_middleware(AuditLogMiddleware)



@app.get("/")
def home():
    return {"message": "API is running successfully!"}

# include routers
routers = [
    auth.router,
    bootstrap.router,
    employees.router,
    departments.router,
    positions.router,
    payroll.router,
    attendance.router,
    salaries.router,
    reports.router,
    alerts.router,
]

for router in routers:
    app.include_router(router)
    app.include_router(router, prefix="/api")
