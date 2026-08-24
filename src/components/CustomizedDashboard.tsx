// Renders the customer's customized dashboard: reads the saved config from
// localStorage and renders enabled widgets in their saved order and size.
// Used by the Overview tab so it reflects the Customize page changes.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { loadConfig, getWidgetMeta } from "@/lib/dashboardConfig";
import { widgetRegistry } from "@/components/dashboard-widgets/registry";

export function CustomizedDashboard() {
  const [config, setConfig] = useState(() => loadConfig());

  // Re-read config whenever the Overview tab mounts or the tab becomes active.
  useEffect(() => {
    setConfig(loadConfig());
    // Also refresh when the window regains focus (e.g. after saving in Customize).
    const onFocus = () => setConfig(loadConfig());
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const enabled = config.widgets
    .filter((w) => w.enabled)
    .sort((a, b) => a.order - b.order);

  if (enabled.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-sm font-medium text-muted-foreground">No widgets enabled</p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Visit Dashboard → Customize to choose your widgets.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="grid grid-cols-1 md:grid-cols-2 gap-5"
    >
      {enabled.map((entry, i) => {
        const meta = getWidgetMeta(entry.id);
        const Widget = widgetRegistry[entry.id];
        if (!meta || !Widget) return null;
        const isFull = entry.size === "full";
        return (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.04 }}
            className={isFull ? "md:col-span-2" : "md:col-span-1"}
          >
            <div className="bg-card border border-border rounded-xl shadow-2xs p-5 h-full">
              <Widget />
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
