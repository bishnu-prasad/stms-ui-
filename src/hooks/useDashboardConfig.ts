import { useCallback, useEffect, useState } from "react";
import {
  buildDefaultConfig,
  loadConfig,
  saveConfig,
  type DashboardConfig,
  type WidgetSize,
} from "@/lib/dashboardConfig";

export function useDashboardConfig() {
  const [config, setConfig] = useState<DashboardConfig>(() => buildDefaultConfig());

  // Load from localStorage on mount (client-side only).
  useEffect(() => {
    setConfig(loadConfig());
  }, []);

  const persist = useCallback((next: DashboardConfig) => {
    setConfig(next);
    saveConfig(next);
  }, []);

  const toggleWidget = useCallback(
    (id: string, enabled: boolean) => {
      setConfig((prev) => {
        const next: DashboardConfig = {
          widgets: prev.widgets.map((w) =>
            w.id === id ? { ...w, enabled } : w
          ),
        };
        return next;
      });
    },
    []
  );

  const setWidgetSize = useCallback((id: string, size: WidgetSize) => {
    setConfig((prev) => ({
      widgets: prev.widgets.map((w) => (w.id === id ? { ...w, size } : w)),
    }));
  }, []);

  const removeWidget = useCallback((id: string) => {
    setConfig((prev) => ({
      widgets: prev.widgets.map((w) =>
        w.id === id ? { ...w, enabled: false } : w
      ),
    }));
  }, []);

  const reorderWidgets = useCallback((orderedIds: string[]) => {
    setConfig((prev) => {
      const orderMap = new Map(orderedIds.map((id, i) => [id, i]));
      return {
        widgets: prev.widgets.map((w) => ({
          ...w,
          order: orderMap.has(w.id) ? orderMap.get(w.id)! : w.order,
        })),
      };
    });
  }, []);

  const save = useCallback(() => {
    setConfig((prev) => {
      saveConfig(prev);
      return prev;
    });
  }, []);

  const reset = useCallback(() => {
    const def = buildDefaultConfig();
    persist(def);
  }, [persist]);

  return {
    config,
    toggleWidget,
    setWidgetSize,
    removeWidget,
    reorderWidgets,
    save,
    reset,
    persist,
  };
}
