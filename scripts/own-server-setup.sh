#!/usr/bin/env bash
# Разовая настройка CRM на собственном сервере: база PostgreSQL, папка документов,
# переменные службы, перенос данных и пароль главного админа. Повторный запуск безопасен.
#   bash scripts/own-server-setup.sh [файл-с-данными.sql]
set -euo pipefail
cd "$(dirname "$0")/.."

DATA_FILE="${1:-}"
SERVICE=pinkbyte
DB=pinkbyte
ROLE=pinkbyte
DATA_DIR=/var/lib/pinkbyte
DROPIN_DIR="/etc/systemd/system/$SERVICE.service.d"
DROPIN="$DROPIN_DIR/crm-database.conf"

if [ -n "$DATA_FILE" ] && [ ! -f "$DATA_FILE" ]; then echo "Файл с данными не найден: $DATA_FILE"; exit 1; fi

echo "1/6 PostgreSQL"
if ! command -v psql >/dev/null; then
  sudo apt-get update -qq
  sudo apt-get install -y postgresql
fi
sudo systemctl enable --now postgresql
PORT="$(sudo -u postgres psql -Atc 'show port')"

echo "2/6 База и пользователь"
if sudo test -f "$DROPIN"; then
  URL="$(sudo sed -n 's/^Environment=DATABASE_URL=//p' "$DROPIN")"
else
  PASS="$(openssl rand -hex 24)"
  URL="postgres://$ROLE:$PASS@127.0.0.1:$PORT/$DB"
  if [ -z "$(sudo -u postgres psql -Atc "select 1 from pg_roles where rolname = '$ROLE'")" ]; then
    sudo -u postgres psql -qc "create role $ROLE login"
  fi
  sudo -u postgres psql -qc "alter role $ROLE password '$PASS'"
  if [ -z "$(sudo -u postgres psql -Atc "select 1 from pg_database where datname = '$DB'")" ]; then
    sudo -u postgres psql -qc "create database $DB owner $ROLE"
  fi
fi
sudo -u postgres psql -q -d "$DB" -c "create extension if not exists pgcrypto"

echo "3/6 Папка документов и переменные службы"
SERVICE_USER="$(systemctl show "$SERVICE" -p User --value)"
sudo mkdir -p "$DATA_DIR/files"
sudo chown -R "${SERVICE_USER:-root}" "$DATA_DIR"
sudo chmod 700 "$DATA_DIR"
if ! sudo test -f "$DROPIN"; then
  sudo mkdir -p "$DROPIN_DIR"
  printf '[Service]\nEnvironment=DATABASE_URL=%s\nEnvironment=CRM_FILES_DIR=%s\nReadWritePaths=%s\n' "$URL" "$DATA_DIR/files" "$DATA_DIR" \
    | sudo tee "$DROPIN" >/dev/null
  sudo chmod 600 "$DROPIN"
  sudo systemctl daemon-reload
fi

run() { psql "$URL" -v ON_ERROR_STOP=1 -q "$@"; }

echo "4/6 Структура базы"
run -c "create table if not exists crm_schema_migrations (name text primary key, applied_at timestamptz not null default now())"
for file in src/lib/crm/migrations/*.sql; do
  name="$(basename "$file")"
  if [ -z "$(run -Atc "select 1 from crm_schema_migrations where name = '$name'")" ]; then
    run --single-transaction -f "$file" -c "insert into crm_schema_migrations (name) values ('$name')"
    echo "  применено: $name"
  fi
done

echo "5/6 Данные"
STAFF_COUNT="$(run -Atc 'select count(*) from crm_staff')"
if [ -n "$DATA_FILE" ] && [ "$STAFF_COUNT" = "0" ]; then
  run --single-transaction -f "$DATA_FILE"
  echo "  данные перенесены"
elif [ -n "$DATA_FILE" ]; then
  echo "  в базе уже есть данные, файл пропущен"
fi

echo "6/6 Пароли для входа в CRM"
if [ "$(run -Atc 'select count(*) from crm_staff')" = "0" ]; then
  read -rp "Почта главного админа: " EMAIL
  read -rp "Имя главного админа: " NAME
  run -v email="$EMAIL" -v name="$NAME" <<'SQL'
insert into crm_staff (email, full_name, role) values (lower(:'email'), :'name', 'admin');
SQL
fi
for EMAIL in $(run -Atc "select email from crm_staff where password_hash is null order by created_at"); do
  while true; do
    read -rsp "Новый пароль для $EMAIL (минимум 8 символов): " PW; echo
    if [ "${#PW}" -ge 8 ]; then break; fi
    echo "  слишком короткий"
  done
  run -v email="$EMAIL" -v pw="$PW" <<'SQL'
update crm_staff set password_hash = crypt(:'pw', gen_salt('bf', 10)) where email = :'email';
SQL
done

echo "Готово. База: $DB, документы: $DATA_DIR/files. Теперь соберите сайт и перезапустите службу."
