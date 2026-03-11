import os
class Config:
    SECRET_KEY = "caterease-secret-key"
    JWT_SECRET_KEY = "super-secret-jwt-key"
    SQLALCHEMY_DATABASE_URI = "sqlite:///caterease.db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    ADMIN_SECRET_CODE = "ADMIN123"