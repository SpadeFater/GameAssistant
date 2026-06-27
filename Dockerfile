# ============================================================
# GameAssistant Dockerfile
# Django 6.0.6 + Python 3.14 + MySQL (via pymysql)
# ============================================================

# ---- 1. Base image ----
# python:3.14-slim matches the project Python version
FROM python:3.14-slim

# ---- 2. Environment variables ----
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# ---- 3. Working directory ----
WORKDIR /app

# ---- 4. Install Python dependencies ----
# COPY requirements.txt first for better layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ---- 5. Copy project code ----
COPY . .

# ---- 6. Collect static files ----
RUN python manage.py collectstatic --noinput

# ---- 7. Non-root user for security ----
RUN useradd -m appuser && chown -R appuser:appuser /app
USER appuser

# ---- 8. Expose port ----
EXPOSE 8000

# ---- 9. Startup ----
CMD ["gunicorn", "gameassistant.wsgi:application", "--bind", "0.0.0.0:8000"]