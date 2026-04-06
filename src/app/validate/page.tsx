"use client";

import { PropertySearch } from "@/components/search/property-search";
import { RuleList } from "@/components/rules/rule-list";
import { ValidationPanel } from "@/components/validation/validation-panel";
import { ValidationReport } from "@/components/validation/validation-report";

export default function ValidatePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Rule Validation</h1>
      <p className="text-gray-600">
        Search for rules, select them, choose a checklist, and run AI-powered
        validation.
      </p>

      <PropertySearch />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <RuleList />
        </div>
        <div>
          <ValidationPanel />
        </div>
      </div>

      <ValidationReport />
    </div>
  );
}
