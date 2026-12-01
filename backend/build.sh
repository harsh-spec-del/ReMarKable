#!/usr/bin/env bash
set -o errexit
python manage.py migrate --noinput
python seed_data.py || true
python manage.py collectstatic --noinput || true
