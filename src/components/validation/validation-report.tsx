"use client";

import { useAppStore } from "@/store/app-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { RuleValidationReport, ValidationResult } from "@/lib/types";

function ResultItem({ result }: { result: ValidationResult }) {
  return (
    <div className="space-y-1 rounded-md border p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge
            variant={result.pass ? "default" : "destructive"}
          >
            {result.pass ? "PASS" : "FAIL"}
          </Badge>
          <Badge
            variant={
              result.severity === "critical"
                ? "destructive"
                : result.severity === "warning"
                  ? "secondary"
                  : "outline"
            }
          >
            {result.severity}
          </Badge>
          <Badge variant="outline">{result.category}</Badge>
        </div>
      </div>
      <p className="text-sm font-medium">{result.checklistItemDescription}</p>
      <p className="text-sm text-gray-600">{result.reasoning}</p>
    </div>
  );
}

function RuleReport({ report }: { report: RuleValidationReport }) {
  const passCount = report.results.filter((r) => r.pass).length;
  const failCount = report.results.filter((r) => !r.pass).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{report.ruleName}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={report.overallPass ? "default" : "destructive"}>
              {report.overallPass ? "PASSED" : "FAILED"}
            </Badge>
            <span className="text-sm text-gray-500">
              {passCount}/{report.results.length} checks passed
            </span>
          </div>
        </div>
        {report.criticalFailures > 0 && (
          <p className="text-sm text-red-600">
            {report.criticalFailures} critical failure(s)
          </p>
        )}
        {report.warnings > 0 && (
          <p className="text-sm text-yellow-600">
            {report.warnings} warning(s)
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {report.results
          .sort((a, b) => {
            if (a.pass !== b.pass) return a.pass ? 1 : -1;
            const sevOrder = { critical: 0, warning: 1, info: 2 };
            return (
              sevOrder[a.severity as keyof typeof sevOrder] -
              sevOrder[b.severity as keyof typeof sevOrder]
            );
          })
          .map((result, idx) => (
            <ResultItem key={idx} result={result} />
          ))}
      </CardContent>
    </Card>
  );
}

export function ValidationReport() {
  const { validationReports, bulkReport, isValidating, clearValidation } =
    useAppStore();

  if (isValidating) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="space-y-2">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
            <p className="text-gray-500">
              AI is analyzing rules against checklist...
            </p>
            <p className="text-sm text-gray-400">
              This may take a moment for each rule.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (validationReports.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          No validation results yet. Select rules and a checklist, then click
          Validate.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold">Validation Results</h3>
        <Button variant="outline" size="sm" onClick={clearValidation}>
          Clear Results
        </Button>
      </div>

      {bulkReport && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  Bulk Validation: {bulkReport.checklistName}
                </p>
                <p className="text-sm text-gray-500">
                  {bulkReport.validatedAt &&
                    new Date(bulkReport.validatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-4 text-sm">
                <span>
                  Total: <strong>{bulkReport.totalRules}</strong>
                </span>
                <span className="text-green-600">
                  Passed: <strong>{bulkReport.passedRules}</strong>
                </span>
                <span className="text-red-600">
                  Failed: <strong>{bulkReport.failedRules}</strong>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Separator />

      <ScrollArea className="h-[600px]">
        <div className="space-y-4">
          {validationReports.map((report) => (
            <RuleReport key={report.ruleId} report={report} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
