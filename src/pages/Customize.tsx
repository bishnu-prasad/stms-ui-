import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, RotateCcw, Save, GripVertical, X, Maximize2, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useDashboardConfig } from "@/hooks/useDashboardConfig";
import {
  CATEGORY_ORDER,
  WIDGET_CATALOG,
  getWidgetMeta,
  type WidgetCategory,
} from "@/lib/dashboardConfig";
import { ICONS, widgetRegistry } from "@/components/dashboard-widgets/registry";

export default function Customize() {
  const { config, toggleWidget, setWidgetSize, removeWidget, reorderWidgets, save, reset } =
    useDashboardConfig();
  const { toast } = useToast();
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Enabled widgets sorted by order — drives the live preview.
  const enabledWidgets = useMemo(
    () =>
      config.widgets
        .filter((w) => w.enabled)
        .sort((a, b) => a.order - b.order),
    [config.widgets]
  );

  function handleSave() {
    save();
    toast({ title: "Dashboard customized successfully." });
  }

  function handleReset() {
    reset();
    toast({ title: "Dashboard reset to default." });
  }

  // ── Drag and drop reorder (native HTML5) ──
  function onDragStart(id: string) {
    setDragId(id);
  }
  function onDragOver(e: React.DragEvent, overId: string) {
    e.preventDefault();
    if (overId !== dragOverId) setDragOverId(overId);
  }
  function onDrop(overId: string) {
    if (!dragId || dragId === overId) {
      setDragId(null);
      setDragOverId(null);
      return;
    }
    const ordered = enabledWidgets.map((w) => w.id);
    const from = ordered.indexOf(dragId);
    const to = ordered.indexOf(overId);
    if (from === -1 || to === -1) return;
    ordered.splice(from, 1);
    ordered.splice(to, 0, dragId);
    reorderWidgets(ordered);
    setDragId(null);
    setDragOverId(null);
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Customize Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Personalize your dashboard by choosing the widgets you need and arranging them the way you want.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Reset to Default
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset dashboard to default?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove your current dashboard customization and restore the default dashboard layout.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleReset}>Reset</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button size="sm" onClick={handleSave}>
            <Save className="w-3.5 h-3.5 mr-1.5" /> Save Changes
          </Button>
        </div>
      </div>

      {/* Available Widgets */}
      <section className="bg-card border border-border rounded-xl shadow-2xs">
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Available Widgets</h2>
          <Badge variant="secondary" className="ml-1 text-[10px]">
            {config.widgets.filter((w) => w.enabled).length}/{WIDGET_CATALOG.length} enabled
          </Badge>
        </div>
        <div className="p-5 space-y-6">
          {CATEGORY_ORDER.map((category) => {
            const widgets = WIDGET_CATALOG.filter((m) => m.category === category);
            return (
              <div key={category}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  {category}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {widgets.map((meta) => {
                    const entry = config.widgets.find((w) => w.id === meta.id);
                    const enabled = entry?.enabled ?? false;
                    const Icon = ICONS[meta.icon] ?? ICONS.Activity;
                    return (
                      <div
                        key={meta.id}
                        className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                          enabled
                            ? "border-blue-300 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20"
                            : "border-border bg-muted/20 hover:bg-muted/40"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-lg shrink-0 ${
                            enabled
                              ? "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-foreground">{meta.name}</p>
                            <Switch
                              checked={enabled}
                              onCheckedChange={(v) => toggleWidget(meta.id, v)}
                              aria-label={`Toggle ${meta.name}`}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 leading-snug">
                            {meta.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dashboard Layout preview */}
      <section className="bg-card border border-border rounded-xl shadow-2xs">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-foreground">Dashboard Layout</h2>
            <Badge variant="outline" className="text-[10px]">Live preview</Badge>
          </div>
          <p className="text-xs text-muted-foreground hidden sm:block">Drag to reorder · toggle size · remove</p>
        </div>
        <div className="p-5">
          {enabledWidgets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <SlidersHorizontal className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No widgets enabled</p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                Enable widgets above to see them in your dashboard layout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enabledWidgets.map((entry) => {
                const meta = getWidgetMeta(entry.id);
                const Widget = widgetRegistry[entry.id];
                if (!meta || !Widget) return null;
                const isFull = entry.size === "full";
                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    className={`${isFull ? "md:col-span-2" : "md:col-span-1"}`}
                  >
                    <div
                      draggable
                      onDragStart={() => onDragStart(entry.id)}
                      onDragEnd={() => { setDragId(null); setDragOverId(null); }}
                      onDragOver={(e) => onDragOver(e, entry.id)}
                      onDrop={() => onDrop(entry.id)}
                      className={`group relative bg-card border rounded-xl shadow-2xs transition-all ${
                        dragOverId === entry.id && dragId !== entry.id
                          ? "border-blue-500 ring-2 ring-blue-400/40"
                          : "border-border"
                      } ${dragId === entry.id ? "opacity-50" : ""}`}
                    >
                      {/* Card toolbar */}
                      <div className="flex items-center justify-between px-3 py-2 border-b border-border/60 bg-muted/30 rounded-t-xl">
                        <div className="flex items-center gap-2 min-w-0">
                          <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" />
                          <span className="text-xs font-semibold text-foreground truncate">{meta.name}</span>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setWidgetSize(entry.id, isFull ? "medium" : "full")}
                            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            title={isFull ? "Set to Medium" : "Set to Full width"}
                          >
                            {isFull ? <Square className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => removeWidget(entry.id)}
                            className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                            title="Remove widget"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {/* Widget body */}
                      <div className="p-4">
                        <Widget />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
