# Deployment

## 1. Staging

```bash
cp .env.example .env
docker compose up --build -d
docker compose logs -f app
```

## 2. Test

```bash
curl http://localhost:8080/health
curl http://localhost:8080/ready
curl -X POST http://localhost:8080/admin/poll-once -H "Authorization: Bearer <ADMIN_TOKEN>"
curl http://localhost:8080/stats -H "Authorization: Bearer <ADMIN_TOKEN>"
```

## 3. DRY RUN bắt buộc

```env
DRY_RUN=true
AUTO_REPLY_ENABLED=false
POLLER_ENABLED=true
```

Chạy tối thiểu 3 ngày, xem bảng `ai_runs`, `tickets`, `guardrail_events`.

## 4. Go-live thử

```env
DRY_RUN=false
AUTO_REPLY_ENABLED=true
SAFE_AUTO_REPLY_TYPES=product_advice,faq,usage,channel_link
```

## 5. Rollback

```env
AUTO_REPLY_ENABLED=false
DRY_RUN=true
```

```bash
docker compose restart app
```
