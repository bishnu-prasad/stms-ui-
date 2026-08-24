// Reusable dashboard widget components + a registry mapping widget id -> component.
// Each widget is self-contained and uses existing STMS styling + mock data.
import {
  Building2,
  Radio,
  Wifi,
  WifiOff,
  AlertTriangle,
  ShieldAlert,
  Battery,
  Zap,
  Thermometer,
  Fuel,
  Gauge,
  Activity,
  Network,
  Server,
  Signal,
  TrendingUp,
  BarChart3,
  BatteryCharging,
  Ticket,
  Clock,
  FileText,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  LineChart,
  Line,
  Cell,
} from "recharts";
import { mockKPIs, mockSeverityTimeline } from "@/data/mockData";
import { Badge } from "@/components/ui/badge";

// Resolve icon name string -> lucide component (keeps dashboardConfig.ts JSX-free).
export const ICONS: Record<string, LucideIcon> = {
  Building2,
  Radio,
  Wifi,
  WifiOff,
  AlertTriangle,
  ShieldAlert,
  Battery,
  Zap,
  Thermometer,
  Fuel,
  Gauge,
  Activity,
  Network,
  Server,
  Signal,
  TrendingUp,
  BarChart3,
  BatteryCharging,
  Ticket,
  Clock,
  FileText,
};

/* ───────────────────────── Shared primitives ───────────────────────── */

function StatWidget({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  accent: string;
}) {
  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <div className={`p-2 rounded-lg ${accent}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold font-mono tracking-tight text-foreground">{value}</div>
      {sub && <p className="text-xs text-muted-foreground mt-2">{sub}</p>}
    </div>
  );
}

function WidgetShell({ children }: { children: React.ReactNode }) {
  return <div className="h-full">{children}</div>;
}

const chartTooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  borderColor: "hsl(var(--border))",
  borderRadius: "8px",
};

/* ───────────────────────── Mock data ───────────────────────── */

const availabilityTrend = Array.from({ length: 24 }).map((_, i) => ({
  time: `${i}:00`,
  availability: +(94 + Math.sin(i / 3) * 2.5 + Math.random() * 1.2).toFixed(1),
}));

const alarmTrendData = [
  { week: "W1", alarms: 250 },
  { week: "W2", alarms: 980 },
  { week: "W3", alarms: 420 },
  { week: "W4", alarms: 1850 },
  { week: "W5", alarms: 624 },
];

const powerConsumptionData = [
  { week: "W1", Mains: 4000, DG: 2400, Battery: 2400 },
  { week: "W2", Mains: 8200, DG: 3100, Battery: 2800 },
  { week: "W3", Mains: 12400, DG: 4500, Battery: 3200 },
  { week: "W4", Mains: 7800, DG: 2900, Battery: 2600 },
  { week: "W5", Mains: 8100, DG: 3000, Battery: 2700 },
];

const batteryTrendData = [
  { week: "W1", voltage: 52.1 },
  { week: "W2", voltage: 51.9 },
  { week: "W3", voltage: 52.3 },
  { week: "W4", voltage: 51.8 },
  { week: "W5", voltage: 52.0 },
];

const recentTickets = [
  { id: "TKT-1042", site: "Vill Baijana", issue: "Battery voltage down", status: "Open", priority: "Critical" },
  { id: "TKT-1041", site: "KATRAJ TUNNEL II", issue: "Mains failure", status: "In Progress", priority: "High" },
  { id: "TKT-1040", site: "Smart City", issue: "High temperature", status: "Open", priority: "High" },
  { id: "TKT-1039", site: "Rudawal", issue: "DG fail to start", status: "Pending", priority: "Medium" },
  { id: "TKT-1038", site: "PALI_KAMLAGRESH", issue: "Smoke alarm", status: "Resolved", priority: "Low" },
];

const pendingTickets = recentTickets.filter((t) => t.status === "Pending" || t.status === "Open").slice(0, 4);

/* ───────────────────────── Widget components ───────────────────────── */

function SiteSummary() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Site Summary</p>
        <div className="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
          <Building2 className="w-4 h-4" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center">
          <div className="text-2xl font-bold font-mono text-foreground">2847</div>
          <div className="text-[11px] text-muted-foreground">Total</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold font-mono text-emerald-600">2842</div>
          <div className="text-[11px] text-muted-foreground">Online</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold font-mono text-red-500">5</div>
          <div className="text-[11px] text-muted-foreground">Offline</div>
        </div>
      </div>
    </WidgetShell>
  );
}

function TotalSites() {
  return <StatWidget label="Total Sites" value={mockKPIs.totalSites.toLocaleString()} sub="+12 since yesterday" icon={Radio} accent="bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400" />;
}

function OnlineSites() {
  return <StatWidget label="Online Sites" value="2,842" sub="99.8% of fleet online" icon={Wifi} accent="bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400" />;
}

function OfflineSites() {
  return <StatWidget label="Offline Sites" value="5" sub="2 no data in last hour" icon={WifiOff} accent="bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-400" />;
}

function ActiveAlarmsWidget() {
  return <StatWidget label="Active Alarms" value={mockKPIs.activeAlarms.toString()} sub="9 critical · 24 high" icon={AlertTriangle} accent="bg-red-50 text-red-500 dark:bg-red-950 dark:text-red-400" />;
}

function CriticalAlarms() {
  return <StatWidget label="Critical Alarms" value="9" sub="3 sites breached SLA" icon={ShieldAlert} accent="bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400" />;
}

function BatteryStatus() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Battery Status</p>
        <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
          <Battery className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold font-mono text-foreground">48.2<span className="text-base text-muted-foreground">V</span></div>
      <p className="text-xs text-muted-foreground mt-2">Avg voltage · 2,334h total runtime</p>
      <div className="mt-3 space-y-2">
        {[{ name: "Vill Baijana", pct: 94 }, { name: "Rudawal", pct: 68 }].map((s) => (
          <div key={s.name}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-muted-foreground truncate">{s.name}</span>
              <span className="font-mono font-semibold text-amber-600">{s.pct}%</span>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${s.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </WidgetShell>
  );
}

function PowerStatus() {
  const sources = [
    { name: "Mains", value: 89, color: "bg-emerald-500" },
    { name: "DG", value: 7, color: "bg-orange-500" },
    { name: "Battery", value: 4, color: "bg-amber-500" },
  ];
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Power Status</p>
        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
          <Zap className="w-4 h-4" />
        </div>
      </div>
      <div className="flex h-3 w-full rounded-full overflow-hidden mb-3">
        {sources.map((s) => (
          <div key={s.name} className={s.color} style={{ width: `${s.value}%` }} title={`${s.name} ${s.value}%`} />
        ))}
      </div>
      <div className="space-y-1.5">
        {sources.map((s) => (
          <div key={s.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className={`w-2 h-2 rounded-full ${s.color}`} /> {s.name}
            </span>
            <span className="font-mono font-semibold text-foreground">{s.value}%</span>
          </div>
        ))}
      </div>
    </WidgetShell>
  );
}

function Temperature() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Temperature</p>
        <div className="p-2 rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
          <Thermometer className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold font-mono text-foreground">34<span className="text-base text-muted-foreground">°C</span></div>
      <p className="text-xs text-muted-foreground mt-2">Avg ambient · 3 hot sites</p>
      <div className="mt-3 space-y-1.5 text-xs">
        {[{ name: "Smart City", temp: "41°C" }, { name: "MUM-01-Bandra", temp: "38°C" }].map((s) => (
          <div key={s.name} className="flex items-center justify-between">
            <span className="text-muted-foreground truncate flex items-center gap-1"><MapPin className="w-3 h-3" />{s.name}</span>
            <span className="font-mono font-semibold text-orange-600">{s.temp}</span>
          </div>
        ))}
      </div>
    </WidgetShell>
  );
}

function DGStatus() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">DG Status</p>
        <div className="p-2 rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
          <Fuel className="w-4 h-4" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-2xl font-bold font-mono text-foreground">12</div>
          <div className="text-[11px] text-muted-foreground">Running</div>
        </div>
        <div>
          <div className="text-2xl font-bold font-mono text-emerald-600">2,835</div>
          <div className="text-[11px] text-muted-foreground">Idle</div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-3">Total runtime: 1,240h this month</p>
    </WidgetShell>
  );
}

function FuelLevel() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fuel Level</p>
        <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
          <Gauge className="w-4 h-4" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="9" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="#F59E0B" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${72 * 2.64} 264`} />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold font-mono text-amber-600">72%</span>
          </div>
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">Avg fuel level</div>
          <p className="text-xs text-muted-foreground mt-1">4 sites below 20%</p>
        </div>
      </div>
    </WidgetShell>
  );
}

function NetworkAvailability() {
  return (
    <WidgetShell>
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Network Availability</p>
        <div className="relative w-32 h-32">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="44" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
            <circle cx="50" cy="50" r="44" fill="none" stroke="#10B981" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${94.7 * 2.765} 276.5`} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold font-mono text-emerald-600">94.7</span>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">/ 100</span>
          </div>
        </div>
        <div className="flex gap-4 text-xs text-center mt-3">
          <div><div className="font-semibold text-foreground">98.2%</div><div className="text-muted-foreground">Uptime</div></div>
          <div className="w-px bg-border" />
          <div><div className="font-semibold text-foreground">5</div><div className="text-muted-foreground">Critical</div></div>
        </div>
      </div>
    </WidgetShell>
  );
}

function ConnectivityStatus() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Connectivity Status</p>
        <div className="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
          <Network className="w-4 h-4" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-3 text-center">
          <div className="text-2xl font-bold font-mono text-emerald-600">2,842</div>
          <div className="text-[11px] text-muted-foreground">Connected</div>
        </div>
        <div className="rounded-lg bg-red-50 dark:bg-red-950/40 p-3 text-center">
          <div className="text-2xl font-bold font-mono text-red-500">5</div>
          <div className="text-[11px] text-muted-foreground">Disconnected</div>
        </div>
      </div>
    </WidgetShell>
  );
}

function GatewayStatus() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Gateway Status</p>
        <div className="p-2 rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <Server className="w-4 h-4" />
        </div>
      </div>
      <div className="space-y-2">
        {[{ name: "Online", value: 2840, color: "text-emerald-600" }, { name: "Offline", value: 7, color: "text-red-500" }, { name: "Degraded", value: 12, color: "text-amber-500" }].map((g) => (
          <div key={g.name} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{g.name}</span>
            <span className={`font-mono font-bold ${g.color}`}>{g.value}</span>
          </div>
        ))}
      </div>
    </WidgetShell>
  );
}

function SignalStrength() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Signal Strength</p>
        <div className="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
          <Signal className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold font-mono text-foreground">-67<span className="text-base text-muted-foreground"> dBm</span></div>
      <p className="text-xs text-muted-foreground mt-2">Avg RSSI · Good signal</p>
      <div className="flex items-end gap-1 mt-3 h-8">
        {[40, 65, 80, 95, 70].map((h, i) => (
          <div key={i} className="flex-1 bg-blue-500/70 rounded-sm" style={{ height: `${h}%` }} />
        ))}
      </div>
    </WidgetShell>
  );
}

function SiteAvailabilityTrend() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-foreground">Site Availability Trend — Last 24h</p>
        <Badge variant="outline" className="text-[10px]">Avg 94.7%</Badge>
      </div>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={availabilityTrend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradAvail" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <YAxis domain={[90, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Area type="monotone" dataKey="availability" stroke="#10B981" fill="url(#gradAvail)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </WidgetShell>
  );
}

function AlarmTrend() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-foreground">Alarm Trend</p>
        <Badge variant="outline" className="text-[10px]">Last 5 weeks</Badge>
      </div>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={alarmTrendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }} />
            <Bar dataKey="alarms" fill="#EF4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </WidgetShell>
  );
}

function PowerConsumption() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-foreground">Power Consumption</p>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Mains</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> DG</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Battery</span>
        </div>
      </div>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={powerConsumptionData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }} />
            <Bar dataKey="Mains" stackId="a" fill="#10B981" />
            <Bar dataKey="DG" stackId="a" fill="#F97316" />
            <Bar dataKey="Battery" stackId="a" fill="#F59E0B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </WidgetShell>
  );
}

function BatteryTrend() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-foreground">Battery Trend</p>
        <Badge variant="outline" className="text-[10px]">Voltage (V)</Badge>
      </div>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={batteryTrendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <YAxis domain={[50, 54]} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Line type="monotone" dataKey="voltage" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </WidgetShell>
  );
}

function TicketList({ tickets }: { tickets: typeof recentTickets }) {
  const statusColor: Record<string, string> = {
    Open: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    "In Progress": "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    Pending: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    Resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  };
  return (
    <div className="space-y-2">
      {tickets.map((t) => (
        <div key={t.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-muted/20">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-foreground">{t.id}</span>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${statusColor[t.status]}`}>{t.status}</span>
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{t.site} · {t.issue}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function OpenTickets() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Open Tickets</p>
        <div className="p-2 rounded-lg bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400">
          <Ticket className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold font-mono text-foreground">14</div>
      <p className="text-xs text-muted-foreground mt-2">3 critical · 6 high</p>
    </WidgetShell>
  );
}

function PendingTickets() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pending Tickets</p>
        <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
          <Clock className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold font-mono text-foreground">6</div>
      <p className="text-xs text-muted-foreground mt-2">Awaiting engineer assignment</p>
    </WidgetShell>
  );
}

function RecentTickets() {
  return (
    <WidgetShell>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-foreground">Recent Tickets</p>
        <FileText className="w-4 h-4 text-muted-foreground" />
      </div>
      <TicketList tickets={recentTickets} />
    </WidgetShell>
  );
}

/* ───────────────────────── Registry ───────────────────────── */

export const widgetRegistry: Record<string, React.ComponentType> = {
  site_summary: SiteSummary,
  total_sites: TotalSites,
  online_sites: OnlineSites,
  offline_sites: OfflineSites,
  active_alarms: ActiveAlarmsWidget,
  critical_alarms: CriticalAlarms,
  battery_status: BatteryStatus,
  power_status: PowerStatus,
  temperature: Temperature,
  dg_status: DGStatus,
  fuel_level: FuelLevel,
  network_availability: NetworkAvailability,
  connectivity_status: ConnectivityStatus,
  gateway_status: GatewayStatus,
  signal_strength: SignalStrength,
  site_availability_trend: SiteAvailabilityTrend,
  alarm_trend: AlarmTrend,
  power_consumption: PowerConsumption,
  battery_trend: BatteryTrend,
  open_tickets: OpenTickets,
  pending_tickets: PendingTickets,
  recent_tickets: RecentTickets,
};
