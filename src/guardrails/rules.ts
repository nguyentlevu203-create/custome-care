import { GuardrailResult } from "../types.js";

export const bannedOutputPhrases = [
  "điều trị",
  "chữa bệnh",
  "trị bệnh",
  "trị mụn",
  "trị viêm da",
  "trắng da",
  "cam kết y khoa",
  "an toàn tuyệt đối",
  "chemical-free",
  "100% hữu cơ",
  "sulfate-free",
  "no.1 tại pháp",
  "sample",
  "mini size",
  "hàng mini"
];

export const highRiskCustomerSignals = [
  "ngứa",
  "rát",
  "dị ứng",
  "nổi mẩn",
  "mẩn đỏ",
  "phồng rộp",
  "kích ứng",
  "bé bị",
  "em bé bị",
  "trẻ bị",
  "hoàn tiền",
  "bồi thường",
  "hàng giả",
  "hàng nhái",
  "vỡ",
  "hỏng",
  "sai hạn",
  "hết hạn",
  "thiếu hàng",
  "bóc phốt",
  "đăng bài",
  "khiếu nại"
];

export const mapSignals = [
  "shop khác rẻ hơn",
  "bán rẻ hơn",
  "phá giá",
  "giá thấp hơn",
  "sao bên kia rẻ"
];

export function classifyCustomerIntent(text: string): Pick<GuardrailResult, "intent" | "riskLevel" | "shouldHandoff" | "reasons"> {
  const lower = text.toLowerCase();
  const reasons: string[] = [];

  if (highRiskCustomerSignals.some((s) => lower.includes(s))) {
    reasons.push("customer_high_risk_signal");
    return { intent: "complaint_or_sensitive_case", riskLevel: "critical", shouldHandoff: true, reasons };
  }

  if (mapSignals.some((s) => lower.includes(s))) {
    reasons.push("map_or_price_compliance_signal");
    return { intent: "map_violation_or_price_objection", riskLevel: "high", shouldHandoff: true, reasons };
  }

  if (/(giá|bao nhiêu|khuyến mãi|voucher|sale)/i.test(text)) {
    return { intent: "price_general", riskLevel: "low", shouldHandoff: false, reasons };
  }

  if (/(mua|link|shopee|tiktok|zalo|đặt hàng)/i.test(text)) {
    return { intent: "channel_link", riskLevel: "low", shouldHandoff: false, reasons };
  }

  if (/(dùng|cách dùng|mùi|da|tóc|bé|gia đình|sữa tắm|dầu gội|dưỡng thể)/i.test(text)) {
    return { intent: "product_advice", riskLevel: "low", shouldHandoff: false, reasons };
  }

  return { intent: "faq", riskLevel: "low", shouldHandoff: false, reasons };
}

export function checkAnswerSafety(answer: string, maxChars: number): Omit<GuardrailResult, "intent"> {
  const lower = answer.toLowerCase();
  const reasons: string[] = [];

  for (const phrase of bannedOutputPhrases) {
    if (lower.includes(phrase.toLowerCase())) {
      reasons.push(`banned_output_phrase:${phrase}`);
    }
  }

  if (answer.length > maxChars) {
    reasons.push("answer_too_long");
  }

  const pass = reasons.length === 0;

  return {
    pass,
    riskLevel: pass ? "low" : "high",
    reasons,
    shouldHandoff: !pass
  };
}

export function combineGuardrails(input: {
  customerText: string;
  answer: string;
  maxChars: number;
}): GuardrailResult {
  const customer = classifyCustomerIntent(input.customerText);

  if (customer.shouldHandoff) {
    return {
      pass: false,
      intent: customer.intent,
      riskLevel: customer.riskLevel,
      reasons: customer.reasons,
      shouldHandoff: true
    };
  }

  const answer = checkAnswerSafety(input.answer, input.maxChars);

  return {
    pass: answer.pass,
    intent: customer.intent,
    riskLevel: answer.pass ? customer.riskLevel : answer.riskLevel,
    reasons: [...customer.reasons, ...answer.reasons],
    shouldHandoff: customer.shouldHandoff || answer.shouldHandoff
  };
}
