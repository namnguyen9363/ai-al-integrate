"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export function ValidationPanel() {
  const {
    selectedRuleIds,
    rules,
    checklists,
    selectedChecklistId,
    isValidating,
    fetchChecklists,
    setSelectedChecklist,
    validateSingleRule,
    validateBulkRules,
  } = useAppStore();

  useEffect(() => {
    fetchChecklists();
  }, [fetchChecklists]);

  const selectedChecklist = checklists.find(
    (c) => c.id === selectedChecklistId
  );

  const canValidate =
    selectedRuleIds.length > 0 && selectedChecklistId && !isValidating;

  const handleValidate = async () => {
    if (!selectedChecklistId) return;

    if (selectedRuleIds.length === 1) {
      await validateSingleRule(selectedRuleIds[0], selectedChecklistId);
    } else {
      await validateBulkRules(
        selectedRuleIds,
        selectedChecklistId,
        selectedChecklist?.name ?? "Checklist"
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Validate Rules</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Checklist</Label>
          <Select
            value={selectedChecklistId ?? ""}
            onValueChange={(val) => setSelectedChecklist(val || null)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a checklist..." />
            </SelectTrigger>
            <SelectContent>
              {checklists.map((cl) => (
                <SelectItem key={cl.id} value={cl.id}>
                  {cl.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md bg-gray-50 p-3 text-sm">
          <p>
            <strong>Selected rules:</strong> {selectedRuleIds.length}
          </p>
          {selectedRuleIds.length > 0 && (
            <ul className="mt-1 list-inside list-disc text-gray-600">
              {selectedRuleIds.slice(0, 5).map((id) => {
                const rule = rules.find((r) => r.id === id);
                return <li key={id}>{rule?.name ?? id}</li>;
              })}
              {selectedRuleIds.length > 5 && (
                <li>...and {selectedRuleIds.length - 5} more</li>
              )}
            </ul>
          )}
        </div>

        <Button
          className="w-full"
          onClick={handleValidate}
          disabled={!canValidate}
        >
          {isValidating
            ? "Validating..."
            : selectedRuleIds.length <= 1
              ? "Validate Rule"
              : `Validate ${selectedRuleIds.length} Rules`}
        </Button>
      </CardContent>
    </Card>
  );
}
