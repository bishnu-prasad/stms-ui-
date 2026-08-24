// Central widget catalog + default configuration for the Customize Dashboard feature.
// Frontend-only: persisted to localStorage under STORAGE_KEY.

export type WidgetSize = "medium" | "full";
export type WidgetCategory =
  | "Operations"
  | "Infrastructure"
  | "Network"
  | "Analytics"
  | "Support";

export interface WidgetMeta {
  id: string;
  name: string;
  category: WidgetCategory;
  description: string;
  /** lucide-react icon element type */
  icon: string; // icon name resolved in the registry to keep this file free of JSX
  defaultSize: WidgetSize;
}

export interface WidgetConfigEntry {
  id: string;
  enabled: boolean;
  order: number;
  size: WidgetSize;
}

export interface DashboardConfig {
  widgets: WidgetConfigEntry[];
}

export const STORAGE_KEY = "stms_dashboard_widgets";

export const CATEGORY_ORDER: WidgetCategory[] = [
  "Operations",
  "Infrastructure",
  "Network",
  "Analytics",
  "Support",
];

export const WIDGET_CATALOG: WidgetMeta[] = [
  // Operations
  { id: "site_summary", name: "Site Summary", category: "Operations", description: "Total, online and offline site counts at a glance.", icon: "Building2", defaultSize: "medium" },
  { id: "total_sites", name: "Total Sites", category: "Operations", description: "Number of sites monitored across the fleet.", icon: "Radio", defaultSize: "medium" },
  { id: "online_sites", name: "Online Sites", category: "Operations", description: "Sites currently reporting telemetry.", icon: "Wifi", defaultSize: "medium" },
  { id: "offline_sites", name: "Offline Sites", category: "Operations", description: "Sites with no data in the last interval.", icon: "WifiOff", defaultSize: "medium" },
  { id: "active_alarms", name: "Active Alarms", category: "Operations", description: "Unresolved alarms across all sites.", icon: "AlertTriangle", defaultSize: "medium" },
  { id: "critical_alarms", name: "Critical Alarms", category: "Operations", description: "Alarms marked as critical severity.", icon: "ShieldAlert", defaultSize: "medium" },

  // Infrastructure
  { id: "battery_status", name: "Battery Status", category: "Infrastructure", description: "Average battery voltage and health.", icon: "Battery", defaultSize: "medium" },
  { id: "power_status", name: "Power Status", category: "Infrastructure", description: "Power source distribution (Mains / DG / Battery).", icon: "Zap", defaultSize: "medium" },
  { id: "temperature", name: "Temperature", category: "Infrastructure", description: "Average site temperature and hot sites.", icon: "Thermometer", defaultSize: "medium" },
  { id: "dg_status", name: "DG Status", category: "Infrastructure", description: "Diesel generator runtime and status.", icon: "Fuel", defaultSize: "medium" },
  { id: "fuel_level", name: "Fuel Level", category: "Infrastructure", description: "Average DG fuel level across the fleet.", icon: "Gauge", defaultSize: "medium" },

  // Network
  { id: "network_availability", name: "Network Availability", category: "Network", description: "Overall network availability score.", icon: "Activity", defaultSize: "medium" },
  { id: "connectivity_status", name: "Connectivity Status", category: "Network", description: "Connected vs disconnected gateways.", icon: "Network", defaultSize: "medium" },
  { id: "gateway_status", name: "Gateway Status", category: "Network", description: "Online and offline gateway counts.", icon: "Server", defaultSize: "medium" },
  { id: "signal_strength", name: "Signal Strength", category: "Network", description: "Average modem signal strength (RSSI).", icon: "Signal", defaultSize: "medium" },

  // Analytics
  { id: "site_availability_trend", name: "Site Availability Trend", category: "Analytics", description: "Availability percentage over the last 24h.", icon: "TrendingUp", defaultSize: "full" },
  { id: "alarm_trend", name: "Alarm Trend", category: "Analytics", description: "Alarm volume trend over recent weeks.", icon: "BarChart3", defaultSize: "full" },
  { id: "power_consumption", name: "Power Consumption", category: "Analytics", description: "Weekly power consumption by source.", icon: "Zap", defaultSize: "full" },
  { id: "battery_trend", name: "Battery Trend", category: "Analytics", description: "Battery voltage trend over recent weeks.", icon: "BatteryCharging", defaultSize: "full" },

  // Support
  { id: "open_tickets", name: "Open Tickets", category: "Support", description: "Currently open support tickets.", icon: "Ticket", defaultSize: "medium" },
  { id: "pending_tickets", name: "Pending Tickets", category: "Support", description: "Tickets awaiting action.", icon: "Clock", defaultSize: "medium" },
  { id: "recent_tickets", name: "Recent Tickets", category: "Support", description: "Latest tickets raised across sites.", icon: "FileText", defaultSize: "full" },
];

// Default dashboard: enabled widgets in order, matching the requested example layout.
const DEFAULT_ENABLED: { id: string; size: WidgetSize }[] = [
  { id: "site_summary", size: "medium" },
  { id: "active_alarms", size: "medium" },
  { id: "site_availability_trend", size: "full" },
  { id: "battery_status", size: "medium" },
  { id: "offline_sites", size: "medium" },
  { id: "network_availability", size: "medium" },
  { id: "recent_tickets", size: "full" },
];

export function buildDefaultConfig(): DashboardConfig {
  const widgets: WidgetConfigEntry[] = WIDGET_CATALOG.map((meta) => {
    const enabledIndex = DEFAULT_ENABLED.findIndex((d) => d.id === meta.id);
    const enabled = enabledIndex !== -1;
    return {
      id: meta.id,
      enabled,
      order: enabled ? enabledIndex : WIDGET_CATALOG.length + WIDGET_CATALOG.indexOf(meta),
      size: enabled ? DEFAULT_ENABLED[enabledIndex].size : meta.defaultSize,
    };
  });
  // Disabled widgets get a stable order after enabled ones.
  let disabledOrder = DEFAULT_ENABLED.length;
  widgets.forEach((w) => {
    if (!w.enabled) {
      w.order = disabledOrder++;
    }
  });
  return { widgets };
}

export function loadConfig(): DashboardConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultConfig();
    const parsed = JSON.parse(raw) as DashboardConfig;
    if (!parsed || !Array.isArray(parsed.widgets)) return buildDefaultConfig();
    // Merge against the catalog so newly-added widgets appear and removed ids drop.
    const existing = new Map(parsed.widgets.map((w) => [w.id, w]));
    const widgets: WidgetConfigEntry[] = WIDGET_CATALOG.map((meta) => {
      const found = existing.get(meta.id);
      return {
        id: meta.id,
        enabled: found?.enabled ?? false,
        order: found?.order ?? WIDGET_CATALOG.length,
        size: (found?.size as WidgetSize) ?? meta.defaultSize,
      };
    });
    return { widgets };
  } catch {
    return buildDefaultConfig();
  }
}

export function saveConfig(config: DashboardConfig): void {
  const serializable: DashboardConfig = {
    widgets: config.widgets
      .filter((w) => WIDGET_CATALOG.some((m) => m.id === w.id))
      .map((w) => ({ id: w.id, enabled: w.enabled, order: w.order, size: w.size })),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
}

export function getWidgetMeta(id: string): WidgetMeta | undefined {
  return WIDGET_CATALOG.find((m) => m.id === id);
}
