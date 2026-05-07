# CTO Review Report v0.2

## 12 vòng rà soát

1. Rà soát kiến trúc Vpage -> Bridge -> Dify -> Guardrail -> Vpage.
2. Sửa cấu hình boolean để chuỗi "false" không bị hiểu thành true.
3. Thêm `ADMIN_TOKEN` cho endpoint quản trị.
4. Thêm `POLLER_ENABLED` để không tự poll khi chưa sẵn sàng.
5. Thêm timeout cho HTTP request.
6. Tách Vpage client, Dify client, guardrail, poller.
7. Thêm audit log `ai_runs`, `guardrail_events`, `tickets`.
8. Thêm backfill lịch sử hội thoại.
9. Thêm PII masking cho số điện thoại, email, mã đơn.
10. Thêm QA mining từ hội thoại người thật.
11. Thêm export Approved Answer Library.
12. Thêm smoke test cho guardrail, normalizer, PII.

## Trạng thái

- Staging-ready: Có.
- Production-ready tuyệt đối: Chưa, cần credential thật và test log thật.
- Go-live khuyến nghị: Bật DRY_RUN 3 ngày, sau đó auto chỉ cho intent an toàn.

## Điểm chưa thể kiểm chứng trong môi trường này

- Vpage credential thật.
- Dify credential thật.
- Hình dạng payload thực tế của từng kênh Vpage trong tài khoản HH.
- Quyền API trả lời hội thoại.
