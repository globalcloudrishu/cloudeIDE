"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { SecondaryButton } from "@/components/ui/Button";
import { LanguageBadge, StatusIndicator } from "@/components/ui/Badge";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { EmptyState, LoadingState, useToast } from "@/components/ui/Feedback";
import { adminService, executionService } from "@/services/apiClient";
import { formatDurationMs, formatTimestamp } from "@/lib/utils";
import {
  AdminLanguageConfig,
  AdminStats,
  ExecutionRecord,
  User,
} from "@/types";

export default function AdminDashboardPage() {
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<{
    reachable: boolean;
    status: string;
    dockerAvailable?: boolean;
  }>({ reachable: false, status: "checking" });
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [executions, setExecutions] = useState<ExecutionRecord[]>([]);
  const [languages, setLanguages] = useState<AdminLanguageConfig[]>([]);

  const fetchTelemetry = async () => {
    const [h, st, us, ex, langs] = await Promise.all([
      adminService.getHealth(),
      adminService.getStats(),
      adminService.getUsers(),
      executionService.list(),
      adminService.getLanguages(),
    ]);
    return { h, st, us, ex, langs };
  };

  const loadAll = async () => {
    setLoading(true);
    const { h, st, us, ex, langs } = await fetchTelemetry();
    setHealth(h);
    setStats(st.stats);
    setStatsError(st.error ?? null);
    setUsers(us.users);
    setExecutions(ex.items);
    setLanguages(langs);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetchTelemetry().then(({ h, st, us, ex, langs }) => {
      if (!active) return;
      setHealth(h);
      setStats(st.stats);
      setStatsError(st.error ?? null);
      setUsers(us.users);
      setExecutions(ex.items);
      setLanguages(langs);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleLanguage = async (lang: AdminLanguageConfig) => {
    const updated = await adminService.updateLanguage({
      ...lang,
      enabled: !lang.enabled,
    });
    setLanguages((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    notify({
      variant: "info",
      title: `${updated.name} ${updated.enabled ? "enabled" : "disabled"}`,
    });
  };

  const chartData = executions.slice(0, 12).map((ex, i) => ({
    name: `#${i + 1}`,
    durationMs: ex.executionTimeMs,
  }));

  const userColumns: ColumnDef<User>[] = [
    {
      key: "name",
      header: "Name",
      render: (u) => <span className="font-medium text-[#F3F4F8]">{u.name}</span>,
    },
    {
      key: "email",
      header: "Email",
      render: (u) => (
        <span className="font-mono text-xs text-[#929AAA]">{u.email}</span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (u) => (
        <span className="rounded border border-[#252B38] bg-[#141923] px-2 py-0.5 font-mono text-[10px] uppercase text-[#8B7CFF]">
          {u.role}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Joined",
      align: "right",
      render: (u) => (
        <span className="font-mono text-[11px] text-[#929AAA]">
          {formatTimestamp(u.createdAt)}
        </span>
      ),
    },
  ];

  const execColumns: ColumnDef<ExecutionRecord>[] = [
    {
      key: "id",
      header: "Execution ID",
      render: (e) => <span className="font-mono text-xs">{e.id}</span>,
    },
    {
      key: "language",
      header: "Language",
      render: (e) => <LanguageBadge language={e.language} />,
    },
    {
      key: "status",
      header: "Status",
      render: (e) => <StatusIndicator status={e.status} />,
    },
    {
      key: "duration",
      header: "Duration",
      align: "right",
      render: (e) => (
        <span className="font-mono text-xs text-[#929AAA]">
          {formatDurationMs(e.executionTimeMs)}
        </span>
      ),
    },
  ];

  return (
    <AppShell>
      <PageHeader
        title="Admin Console"
        description="System health, execution telemetry, user administration, and supported runtime configuration."
        meta={
          <div className="inline-flex items-center gap-2 text-xs">
            <StatusIndicator
              status={health.reachable ? "online" : "offline"}
              label={
                health.reachable
                  ? `Backend API: ${health.status}`
                  : "Backend API: Unreachable"
              }
            />
          </div>
        }
        actions={
          <SecondaryButton
            size="sm"
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={loadAll}
          >
            Refresh Telemetry
          </SecondaryButton>
        }
      />

      {loading ? (
        <LoadingState label="Querying admin telemetry..." />
      ) : (
        <div className="mt-6 space-y-6">
          {!stats && (
            <div className="flex items-start gap-3 rounded-md border border-[#E9B45D]/35 bg-[#E9B45D]/10 p-4 text-xs">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E9B45D]" />
              <div>
                <p className="font-semibold text-[#E9B45D]">
                  Live Admin Metrics Unavailable
                </p>
                <p className="mt-1 text-[#F3F4F8]">
                  {statsError ??
                    "Sign in with an administrator account while the FastAPI backend is running to view live PostgreSQL user and execution metrics. Local preview never fabricates AWS or Nagios telemetry."}
                </p>
              </div>
            </div>
          )}

          {/* KPI GRID */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              {
                label: "Registered Users",
                val: stats ? String(stats.totalUsers) : "—",
                icon: <Users className="h-4 w-4 text-[#8B7CFF]" />,
              },
              {
                label: "Active Users",
                val: stats ? String(stats.activeUsers) : "—",
                icon: <ShieldCheck className="h-4 w-4 text-[#5B9DFF]" />,
              },
              {
                label: "Total Executions",
                val: stats ? String(stats.totalExecutions) : "—",
                icon: <Cpu className="h-4 w-4 text-[#8B7CFF]" />,
              },
              {
                label: "Successful Runs",
                val: stats ? String(stats.successfulExecutions) : "—",
                icon: <CheckCircle2 className="h-4 w-4 text-[#35C98A]" />,
              },
              {
                label: "Failed Runs",
                val: stats ? String(stats.failedExecutions) : "—",
                icon: <AlertTriangle className="h-4 w-4 text-[#F16B76]" />,
              },
              {
                label: "API Availability",
                val: stats ? `${stats.systemAvailability}%` : health.reachable ? "100%" : "0%",
                icon: <Server className="h-4 w-4 text-[#35C98A]" />,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-md border border-[#252B38] bg-[#10131B] p-4"
              >
                <div className="flex items-center justify-between text-[11px] text-[#929AAA]">
                  <span>{item.label}</span>
                  {item.icon}
                </div>
                <p className="mt-2 font-mono text-xl font-semibold text-[#F3F4F8]">
                  {item.val}
                </p>
              </div>
            ))}
          </div>

          {/* SYSTEM HEALTH & LATENCY CHART */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-md border border-[#252B38] bg-[#10131B] p-5 lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F3F4F8]">
                <Activity className="h-4 w-4 text-[#8B7CFF]" />
                <span>System Health Probes</span>
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between rounded border border-[#252B38] bg-[#0D1017] px-3 py-2.5">
                  <span className="text-[#929AAA]">FastAPI Gateway (/health)</span>
                  <StatusIndicator
                    status={health.reachable ? "online" : "offline"}
                  />
                </div>
                <div className="flex items-center justify-between rounded border border-[#252B38] bg-[#0D1017] px-3 py-2.5">
                  <span className="text-[#929AAA]">Docker Execution Worker</span>
                  <StatusIndicator
                    status={
                      health.reachable
                        ? health.dockerAvailable
                          ? "online"
                          : "degraded"
                        : "offline"
                    }
                    label={
                      health.reachable
                        ? health.dockerAvailable
                          ? "Docker Ready"
                          : "Docker Daemon Offline"
                        : "Unknown"
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded border border-[#252B38] bg-[#0D1017] px-3 py-2.5">
                  <span className="text-[#929AAA]">
                    Nagios Core (CLIENT2)
                  </span>
                  <span className="font-mono text-[11px] text-[#929AAA]">
                    External Web UI (:80/nagios)
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-md border border-[#252B38] bg-[#10131B] p-5 lg:col-span-7">
              <h2 className="text-xs font-semibold text-[#F3F4F8]">
                Recent Execution Latency (ms)
              </h2>
              <div className="mt-4 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      stroke="#929AAA"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#929AAA"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "#141923",
                        border: "1px solid #252B38",
                        borderRadius: "4px",
                        fontSize: "12px",
                        color: "#F3F4F8",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="durationMs"
                      stroke="#5B9DFF"
                      fill="#5B9DFF"
                      fillOpacity={0.18}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* SUPPORTED LANGUAGE CONFIGURATION */}
          <section>
            <h2 className="mb-3 text-sm font-semibold text-[#F3F4F8]">
              Supported Language Configuration
            </h2>
            <div className="overflow-x-auto rounded-md border border-[#252B38] bg-[#10131B]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#252B38] bg-[#141923] text-[11px] uppercase text-[#929AAA]">
                  <tr>
                    <th className="px-4 py-2.5">Runtime</th>
                    <th className="px-4 py-2.5">Docker Image</th>
                    <th className="px-4 py-2.5">Timeout</th>
                    <th className="px-4 py-2.5">Memory Cap</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252B38]">
                  {languages.map((lang) => (
                    <tr key={lang.id}>
                      <td className="px-4 py-3">
                        <LanguageBadge language={lang.id} showVersion />
                      </td>
                      <td className="px-4 py-3 font-mono text-[#929AAA]">
                        {lang.dockerImage}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#F3F4F8]">
                        {lang.timeoutSeconds}s
                      </td>
                      <td className="px-4 py-3 font-mono text-[#F3F4F8]">
                        {lang.memoryLimitMb} MB
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleLanguage(lang)}
                          className={`rounded border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                            lang.enabled
                              ? "border-[#35C98A]/30 bg-[#35C98A]/10 text-[#35C98A]"
                              : "border-[#252B38] bg-[#141923] text-[#929AAA]"
                          }`}
                        >
                          {lang.enabled ? "Enabled" : "Disabled"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* USERS + EXECUTION LOGS */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <h2 className="mb-3 text-sm font-semibold text-[#F3F4F8]">
                User Management
              </h2>
              <DataTable
                data={users}
                columns={userColumns}
                rowKey={(u) => u.id}
                emptyState={
                  <EmptyState
                    icon={<Users className="h-5 w-5" />}
                    title="No admin user list loaded"
                    description="Authenticate as an admin against the FastAPI backend to manage registered users."
                  />
                }
              />
            </div>

            <div>
              <h2 className="mb-3 text-sm font-semibold text-[#F3F4F8]">
                Recent Execution Logs
              </h2>
              <DataTable
                data={executions.slice(0, 6)}
                columns={execColumns}
                rowKey={(e) => e.id}
              />
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
