"use client";

import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function RuleList() {
  const {
    rules,
    selectedRuleIds,
    loadingRules,
    selectedLibraryId,
    toggleRuleSelection,
    selectAllRules,
    clearRuleSelection,
  } = useAppStore();

  if (!selectedLibraryId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          Select a company, property, and library to view rules.
        </CardContent>
      </Card>
    );
  }

  if (loadingRules) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          Loading rules...
        </CardContent>
      </Card>
    );
  }

  if (rules.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          No rules found in this library.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>
          Rules ({rules.length})
          {selectedRuleIds.length > 0 && (
            <span className="ml-2 text-sm font-normal text-gray-500">
              {selectedRuleIds.length} selected
            </span>
          )}
        </CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={selectAllRules}>
            Select All
          </Button>
          <Button variant="outline" size="sm" onClick={clearRuleSelection}>
            Clear
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12" />
              <TableHead>Name</TableHead>
              <TableHead className="w-24">Status</TableHead>
              <TableHead className="w-24">Enabled</TableHead>
              <TableHead className="w-32">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell>
                  <Checkbox
                    checked={selectedRuleIds.includes(rule.id)}
                    onCheckedChange={() => toggleRuleSelection(rule.id)}
                  />
                </TableCell>
                <TableCell className="font-medium">{rule.name}</TableCell>
                <TableCell>
                  <Badge
                    variant={rule.published ? "default" : "secondary"}
                  >
                    {rule.published ? "Published" : "Draft"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={rule.enabled ? "default" : "destructive"}
                  >
                    {rule.enabled ? "Yes" : "No"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-gray-500">
                  {new Date(rule.updatedAt).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
