# HH Vpage x Dify AI Bridge v0.2 Final

Bản scaffold thực chiến để gắn AI CSKH LPM vào Vpage/Nhanh.

## Mục tiêu

- Đọc hội thoại từ Vpage.
- Lấy tin nhắn mới nhất của khách.
- Gửi sang Dify Chat App / Chatflow.
- Kiểm tra guardrail trước khi trả lời.
- Trả lời lại Vpage nếu an toàn.
- Tạo ticket nếu case rủi ro.
- Backfill hội thoại cũ để tạo kho Q/A CSKH đã duyệt.

## Kiến trúc

```text
Khách hàng
 -> Vpage/Nhanh gom chat
 -> HH AI Bridge
 -> Dify AI Brain
 -> Guardrail HH
 -> Vpage reply API
 -> CSKH thật tiếp quản case rủi ro
```

## Chạy nhanh

```bash
cp .env.example .env
docker compose up --build
```

Test:

```bash
curl http://localhost:8080/health
curl http://localhost:8080/ready
curl -X POST http://localhost:8080/admin/poll-once -H "Authorization: Bearer <ADMIN_TOKEN>"
```

## Chế độ an toàn mặc định

```env
DRY_RUN=true
AUTO_REPLY_ENABLED=false
POLLER_ENABLED=false
```

Không bật auto-reply trước khi chạy staging ít nhất 3 ngày với dữ liệu thật.

## Go-live có kiểm soát

Chỉ bật auto cho intent an toàn:

```env
DRY_RUN=false
AUTO_REPLY_ENABLED=true
SAFE_AUTO_REPLY_TYPES=product_advice,faq,usage,channel_link
```

Các case luôn chuyển người thật:

- Kích ứng, ngứa, rát, dị ứng, nổi mẩn.
- Trẻ em/bé dùng bị phản ứng.
- Hàng giả, hàng hỏng, vỡ, thiếu, sai hạn.
- Hoàn tiền, bồi thường.
- Shop khác bán rẻ hơn, phá giá/MAP.
- Khiếu nại public, dọa đăng bài.

## Scripts

```bash
npm run dev
npm run build
npm run migrate
npm run smoke
npm run backfill:vpage
npm run history:mine
npm run export:answers
```
