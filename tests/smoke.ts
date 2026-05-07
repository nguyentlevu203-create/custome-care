import assert from "node:assert/strict";
import { classifyCustomerIntent, checkAnswerSafety, combineGuardrails } from "../src/guardrails/rules.js";
import { maskPii } from "../src/history/piiMasker.js";
import { normalizeLatestCustomerMessage } from "../src/services/messageNormalizer.js";

function main() {
  const c1 = classifyCustomerIntent("Dùng xong bị ngứa và rát");
  assert.equal(c1.shouldHandoff, true);
  assert.equal(c1.riskLevel, "critical");

  const a1 = checkAnswerSafety("Sản phẩm này điều trị viêm da rất tốt", 900);
  assert.equal(a1.pass, false);

  const g1 = combineGuardrails({
    customerText: "LPM có mùi nào thơm nhẹ không?",
    answer: "Dạ có ạ, mình thích hương hoa nhẹ hay trái cây tươi hơn ạ?",
    maxChars: 900
  });
  assert.equal(g1.pass, true);

  const masked = maskPii("SĐT 0988123456 email a@test.com đơn DH123456");
  assert.equal(masked.includes("0988123456"), false);
  assert.equal(masked.includes("a@test.com"), false);
  assert.equal(masked.includes("DH123456"), false);

  const latest = normalizeLatestCustomerMessage(
    { id: "c1", pageId: "p1", recipientId: "r1" },
    [
      { id: "m1", content: "CSKH trả lời", fromAdmin: true, createdAt: 1 },
      { id: "m2", content: "Khách hỏi sản phẩm", fromAdmin: false, createdAt: 2 }
    ]
  );
  assert.equal(latest?.text, "Khách hỏi sản phẩm");

  console.log("SMOKE_TEST_PASS");
}

main();
