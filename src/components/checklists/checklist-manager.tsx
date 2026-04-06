"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

const CATEGORIES = [
  { value: "event", label: "Event" },
  { value: "condition", label: "Condition" },
  { value: "custom_code", label: "Custom Code" },
  { value: "general", label: "General" },
];

const SEVERITIES = [
  { value: "critical", label: "Critical" },
  { value: "warning", label: "Warning" },
  { value: "info", label: "Info" },
];

function severityColor(severity: string) {
  switch (severity) {
    case "critical":
      return "destructive" as const;
    case "warning":
      return "secondary" as const;
    default:
      return "outline" as const;
  }
}

export function ChecklistManager() {
  const {
    checklists,
    currentChecklist,
    loadingChecklists,
    fetchChecklists,
    fetchChecklist,
    createChecklist,
    deleteChecklist,
    addChecklistItem,
    deleteChecklistItem,
  } = useAppStore();

  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // New item form
  const [itemCategory, setItemCategory] = useState("event");
  const [itemDescription, setItemDescription] = useState("");
  const [itemAiPrompt, setItemAiPrompt] = useState("");
  const [itemSeverity, setItemSeverity] = useState("warning");
  const [showItemDialog, setShowItemDialog] = useState(false);

  useEffect(() => {
    fetchChecklists();
  }, [fetchChecklists]);

  const handleCreateChecklist = async () => {
    if (!newName.trim()) return;
    await createChecklist(newName, newDesc || undefined);
    setNewName("");
    setNewDesc("");
    setShowCreateDialog(false);
  };

  const handleAddItem = async () => {
    if (!currentChecklist || !itemDescription.trim() || !itemAiPrompt.trim())
      return;
    await addChecklistItem(currentChecklist.id, {
      category: itemCategory,
      description: itemDescription,
      aiPrompt: itemAiPrompt,
      severity: itemSeverity,
      order: (currentChecklist.items?.length ?? 0) + 1,
    });
    setItemDescription("");
    setItemAiPrompt("");
    setItemCategory("event");
    setItemSeverity("warning");
    setShowItemDialog(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Checklists</h2>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            New Checklist
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Checklist</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Pre-Publish Validation"
                />
              </div>
              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What this checklist validates..."
                />
              </div>
              <Button onClick={handleCreateChecklist} disabled={!newName.trim()}>
                Create
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loadingChecklists && <p className="text-gray-500">Loading...</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Checklist list */}
        <div className="space-y-2">
          {checklists.map((cl) => (
            <Card
              key={cl.id}
              className={`cursor-pointer transition-colors hover:bg-gray-50 ${
                currentChecklist?.id === cl.id ? "ring-2 ring-blue-500" : ""
              }`}
              onClick={() => fetchChecklist(cl.id)}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{cl.name}</p>
                  {cl.description && (
                    <p className="text-sm text-gray-500">{cl.description}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChecklist(cl.id);
                  }}
                >
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
          {checklists.length === 0 && !loadingChecklists && (
            <p className="py-8 text-center text-gray-500">
              No checklists yet. Create one to get started.
            </p>
          )}
        </div>

        {/* Checklist detail */}
        <div className="md:col-span-2">
          {currentChecklist ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{currentChecklist.name}</CardTitle>
                <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
                  <DialogTrigger className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                    Add Item
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Add Checklist Item</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Category</Label>
                          <Select
                            value={itemCategory}
                            onValueChange={(val) => setItemCategory(val ?? "event")}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CATEGORIES.map((c) => (
                                <SelectItem key={c.value} value={c.value}>
                                  {c.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Severity</Label>
                          <Select
                            value={itemSeverity}
                            onValueChange={(val) => setItemSeverity(val ?? "warning")}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SEVERITIES.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                  {s.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Input
                          value={itemDescription}
                          onChange={(e) => setItemDescription(e.target.value)}
                          placeholder="e.g., Rule must use Window Loaded event"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>AI Validation Prompt</Label>
                        <Textarea
                          value={itemAiPrompt}
                          onChange={(e) => setItemAiPrompt(e.target.value)}
                          placeholder="Instruction for AI to validate this check. e.g., Check if the rule's eventList contains a 'Window Loaded' event type..."
                          rows={4}
                        />
                      </div>
                      <Button
                        onClick={handleAddItem}
                        disabled={
                          !itemDescription.trim() || !itemAiPrompt.trim()
                        }
                      >
                        Add Item
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {currentChecklist.items?.length === 0 && (
                  <p className="py-8 text-center text-gray-500">
                    No items yet. Add validation criteria to this checklist.
                  </p>
                )}
                <div className="space-y-3">
                  {currentChecklist.items?.map((item, idx) => (
                    <div key={item.id}>
                      {idx > 0 && <Separator className="mb-3" />}
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant={severityColor(item.severity)}>
                              {item.severity}
                            </Badge>
                            <Badge variant="outline">{item.category}</Badge>
                          </div>
                          <p className="font-medium">{item.description}</p>
                          <p className="text-sm text-gray-500">
                            AI: {item.aiPrompt}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700"
                          onClick={() =>
                            deleteChecklistItem(currentChecklist.id, item.id)
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                Select a checklist to view its items.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
