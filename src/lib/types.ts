// Adobe Reactor API types

export interface AdobeProperty {
  id: string;
  name: string;
  platform: string;
  enabled: boolean;
  companyId: string;
}

export interface AdobeLibrary {
  id: string;
  name: string;
  state: string;
  buildRequired: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdobeRule {
  id: string;
  name: string;
  published: boolean;
  enabled: boolean;
  revisionNumber: number;
  createdAt: string;
  updatedAt: string;
}

export interface RuleComponent {
  name: string;
  negate: boolean;
  rule_order: number;
  settings: Record<string, unknown>;
}

export interface RuleDetail {
  ruleId: string;
  ruleName: string;
  published: boolean;
  eventList: RuleComponent[];
  conditionList: RuleComponent[];
  customCodeList: RuleComponent[];
  actionList: RuleComponent[];
}

// Validation types

export interface ValidationResult {
  checklistItemId: string;
  checklistItemDescription: string;
  category: string;
  severity: "critical" | "warning" | "info";
  pass: boolean;
  reasoning: string;
}

export interface RuleValidationReport {
  ruleId: string;
  ruleName: string;
  results: ValidationResult[];
  overallPass: boolean;
  criticalFailures: number;
  warnings: number;
  validatedAt: string;
}

export interface BulkValidationReport {
  checklistId: string;
  checklistName: string;
  reports: RuleValidationReport[];
  totalRules: number;
  passedRules: number;
  failedRules: number;
  validatedAt: string;
}
