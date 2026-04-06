"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/app-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PropertySearch() {
  const {
    companies,
    properties,
    libraries,
    selectedCompanyId,
    selectedPropertyId,
    selectedLibraryId,
    loadingCompanies,
    loadingProperties,
    loadingLibraries,
    fetchCompanies,
    fetchProperties,
    fetchLibraries,
    fetchRules,
    setSelectedCompany,
    setSelectedProperty,
    setSelectedLibrary,
  } = useAppStore();

  const [propertySearch, setPropertySearch] = useState("");

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  useEffect(() => {
    if (selectedCompanyId) {
      fetchProperties(selectedCompanyId, propertySearch || undefined);
    }
  }, [selectedCompanyId, propertySearch, fetchProperties]);

  useEffect(() => {
    if (selectedPropertyId) {
      fetchLibraries(selectedPropertyId);
    }
  }, [selectedPropertyId, fetchLibraries]);

  useEffect(() => {
    if (selectedLibraryId) {
      fetchRules(selectedLibraryId);
    }
  }, [selectedLibraryId, fetchRules]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Search Adobe Launch</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Company</Label>
            <Select
              value={selectedCompanyId ?? ""}
              onValueChange={(val) => setSelectedCompany(val || null)}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    loadingCompanies ? "Loading..." : "Select company"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Property</Label>
            <Input
              placeholder="Search properties..."
              value={propertySearch}
              onChange={(e) => setPropertySearch(e.target.value)}
              disabled={!selectedCompanyId}
              className="mb-2"
            />
            <Select
              value={selectedPropertyId ?? ""}
              onValueChange={(val) => setSelectedProperty(val || null)}
              disabled={!selectedCompanyId}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    loadingProperties ? "Loading..." : "Select property"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {properties.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Library</Label>
            <Select
              value={selectedLibraryId ?? ""}
              onValueChange={(val) => setSelectedLibrary(val || null)}
              disabled={!selectedPropertyId}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    loadingLibraries ? "Loading..." : "Select library"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {libraries.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.name} ({l.state})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
