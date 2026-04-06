"use client";

import { PropertySearch } from "@/components/search/property-search";
import { RuleList } from "@/components/rules/rule-list";
import { ValidationPanel } from "@/components/validation/validation-panel";
import { ValidationReport } from "@/components/validation/validation-report";

export default function HomePage() {
  return (
    <div className="space-y-6">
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
