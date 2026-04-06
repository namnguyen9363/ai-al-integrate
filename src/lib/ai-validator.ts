import { env } from "@/config/env";
import type { ChecklistItem } from "./db/schema";
import type {
  RuleDetail,
  ValidationResult,
  RuleValidationReport,
} from "./types";

interface OpenRouterMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

async function chatCompletion(messages: OpenRouterMessage[]): Promise<string> {
  const response = await fetch(`${env.openRouter.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.openRouter.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.openRouter.model,
      max_tokens: 1024,
      messages,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`OpenRouter API error ${response.status}: ${errorBody}`);
  }

  const data = (await response.json()) as OpenRouterResponse;
  return data.choices[0]?.message?.content ?? "";
}

function buildValidationPrompt(
  rule: RuleDetail,
  checklistItem: ChecklistItem
): string {
  return `You are an Adobe Launch (Adobe Experience Platform Tags) expert reviewing a rule configuration against a quality checklist.

## Rule Information
- **Rule Name**: ${rule.ruleName}
- **Published**: ${rule.published}

### Events
${JSON.stringify(rule.eventList, null, 2)}

### Conditions
${JSON.stringify(rule.conditionList, null, 2)}

### Custom Code Actions
${JSON.stringify(rule.customCodeList, null, 2)}

### Other Actions
${JSON.stringify(rule.actionList, null, 2)}

## Checklist Item to Validate
- **Category**: ${checklistItem.category}
- **Description**: ${checklistItem.description}
- **Severity**: ${checklistItem.severity}
- **Validation Instruction**: ${checklistItem.aiPrompt}

## Your Task
Analyze the rule configuration above against the checklist item. Determine if the rule PASSES or FAILS this check.

Respond in this exact JSON format:
{
  "pass": true or false,
  "reasoning": "A clear, concise explanation (2-4 sentences) of why this rule passes or fails the check. Reference specific parts of the rule configuration in your reasoning."
}

Only output valid JSON, nothing else.`;
}

async function validateSingleCheck(
  rule: RuleDetail,
  checklistItem: ChecklistItem
): Promise<ValidationResult> {
  const prompt = buildValidationPrompt(rule, checklistItem);

  const responseText = await chatCompletion([
    { role: "user", content: prompt },
  ]);

  let parsed: { pass: boolean; reasoning: string };
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(jsonMatch?.[0] ?? responseText);
  } catch {
    parsed = {
      pass: false,
      reasoning: `AI response could not be parsed: ${responseText.slice(0, 200)}`,
    };
  }

  return {
    checklistItemId: checklistItem.id,
    checklistItemDescription: checklistItem.description,
    category: checklistItem.category,
    severity: checklistItem.severity,
    pass: parsed.pass,
    reasoning: parsed.reasoning,
  };
}

export async function validateRule(
  rule: RuleDetail,
  checklistItems: ChecklistItem[]
): Promise<RuleValidationReport> {
  const results = await Promise.all(
    checklistItems.map((item) => validateSingleCheck(rule, item))
  );

  const criticalFailures = results.filter(
    (r) => !r.pass && r.severity === "critical"
  ).length;
  const warnings = results.filter(
    (r) => !r.pass && r.severity === "warning"
  ).length;

  return {
    ruleId: rule.ruleId,
    ruleName: rule.ruleName,
    results,
    overallPass: criticalFailures === 0,
    criticalFailures,
    warnings,
    validatedAt: new Date().toISOString(),
  };
}

export async function validateRules(
  rules: RuleDetail[],
  checklistItems: ChecklistItem[]
): Promise<RuleValidationReport[]> {
  const reports: RuleValidationReport[] = [];

  for (const rule of rules) {
    const report = await validateRule(rule, checklistItems);
    reports.push(report);
  }

  return reports;
}
