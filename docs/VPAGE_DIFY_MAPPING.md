# Vpage x Dify Mapping

## Vpage

- `/conversation/list`: lấy danh sách hội thoại.
- `/conversation/messages`: lấy tin nhắn/bình luận trong hội thoại.
- `/conversation/reply`: trả lời hội thoại.

## Dify

- `/chat-messages`: gửi query tới Dify Chat App/Chatflow.
- Dùng `conversation_id` từ Dify để giữ ngữ cảnh.
- Dùng `user = vpage:{conversationId}` để tách khách.

## Flow

```text
conversation/list
 -> conversation/messages
 -> normalize latest customer message
 -> Dify /chat-messages
 -> guardrail
 -> conversation/reply
```
