import React from "react";
import Link from "next/link";
import { Container, Cpu, Lock, Server, Terminal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { PrimaryButton } from "@/components/ui/Button";
import { LANGUAGE_LIST } from "@/lib/languages";

export default function DocumentationPage() {
  return (
    <AppShell>
      <PageHeader
        title="Documentation"
        description="Runtime specifications, container security model, REST API endpoints, and AWS Puppet/Nagios deployment."
        actions={
          <Link href="/playground">
            <PrimaryButton
              size="sm"
              leftIcon={<Terminal className="h-3.5 w-3.5" />}
            >
              Open Playground
            </PrimaryButton>
          </Link>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Table of contents */}
        <aside className="lg:col-span-3">
          <div className="sticky top-6 rounded-md border border-[#252B38] bg-[#10131B] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#929AAA]">
              On this page
            </p>
            <nav className="mt-3 space-y-2 text-xs text-[#929AAA]">
              <a href="#runtimes" className="block hover:text-[#F3F4F8]">
                Supported Runtimes
              </a>
              <a href="#security" className="block hover:text-[#F3F4F8]">
                Sandbox Security Model
              </a>
              <a href="#api" className="block hover:text-[#F3F4F8]">
                REST API Reference
              </a>
              <a href="#infrastructure" className="block hover:text-[#F3F4F8]">
                AWS, Puppet & Nagios
              </a>
              <a href="#terms" className="block hover:text-[#F3F4F8]">
                Acceptable Use
              </a>
            </nav>
          </div>
        </aside>

        {/* Main docs body */}
        <div className="space-y-8 lg:col-span-9">
          <section
            id="runtimes"
            className="rounded-md border border-[#252B38] bg-[#10131B] p-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B7CFF]">
              <Cpu className="h-4 w-4" />
              <span>Supported Runtimes</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[#F3F4F8]">
              Compiler & Interpreter Images
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#929AAA]">
              Every execution runs inside a dedicated, ephemeral Docker image
              with deterministic resource quotas.
            </p>

            <div className="mt-4 overflow-x-auto rounded border border-[#252B38]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#252B38] bg-[#141923] text-[11px] uppercase text-[#929AAA]">
                  <tr>
                    <th className="px-3 py-2">Language</th>
                    <th className="px-3 py-2">Toolchain</th>
                    <th className="px-3 py-2">Container Image</th>
                    <th className="px-3 py-2">Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252B38]">
                  {LANGUAGE_LIST.map((l) => (
                    <tr key={l.id}>
                      <td className="px-3 py-2.5 font-medium text-[#F3F4F8]">
                        {l.name}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[#929AAA]">
                        {l.runtimeLabel}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[#5B9DFF]">
                        {l.dockerImage}
                      </td>
                      <td className="px-3 py-2.5 text-[#929AAA]">
                        {l.compiled ? "Compile + Execute" : "Direct Execute"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section
            id="security"
            className="rounded-md border border-[#252B38] bg-[#10131B] p-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#35C98A]">
              <Lock className="h-4 w-4" />
              <span>Sandbox Security Model</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[#F3F4F8]">
              Container Isolation Controls
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#929AAA]">
              <li>
                <strong className="text-[#F3F4F8]">Non-root execution:</strong>{" "}
                Containers execute under unprivileged UID/GID (`65534:65534` /
                sandbox user) with `--cap-drop=ALL` and
                `--security-opt=no-new-privileges`.
              </li>
              <li>
                <strong className="text-[#F3F4F8]">Network disabled:</strong>{" "}
                `network_mode=&quot;none&quot;` prevents outbound sockets, DNS
                exfiltration, and internal metadata service access.
              </li>
              <li>
                <strong className="text-[#F3F4F8]">Resource quotas:</strong>{" "}
                Enforced `--memory`, `--cpus`, `--pids-limit`, read-only rootfs
                with bounded `/tmp` tmpfs, and strict execution timeouts.
              </li>
              <li>
                <strong className="text-[#F3F4F8]">Worker separation:</strong>{" "}
                Untrusted code is never executed inside the FastAPI web server
                process and the Docker socket is never mounted into user
                execution containers.
              </li>
            </ul>
          </section>

          <section
            id="api"
            className="rounded-md border border-[#252B38] bg-[#10131B] p-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B9DFF]">
              <Container className="h-4 w-4" />
              <span>REST API Reference</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[#F3F4F8]">
              FastAPI v1 Endpoints
            </h2>
            <div className="mt-4 space-y-2 font-mono text-xs">
              {[
                ["POST", "/api/v1/auth/register", "Register a developer account"],
                ["POST", "/api/v1/auth/login", "Authenticate and receive JWT"],
                ["GET", "/api/v1/users/me", "Retrieve current authenticated user"],
                ["GET / POST", "/api/v1/projects", "List or create saved projects"],
                ["GET / PUT / DELETE", "/api/v1/projects/{id}", "Manage individual project"],
                ["POST / GET", "/api/v1/executions", "Submit code for remote execution or list history"],
                ["GET / POST", "/api/v1/snippets", "Manage saved code snippets"],
                ["GET", "/api/v1/health", "Service & Docker worker health probe"],
                ["POST", "/api/v1/admin/languages", "Configure runtime limits (Admin only)"],
              ].map(([method, route, desc]) => (
                <div
                  key={route + method}
                  className="flex flex-col justify-between gap-1 rounded border border-[#252B38] bg-[#0D1017] px-3 py-2 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[#8B7CFF]">{method}</span>
                    <span className="text-[#F3F4F8]">{route}</span>
                  </div>
                  <span className="font-sans text-[#929AAA]">{desc}</span>
                </div>
              ))}
            </div>
          </section>

          <section
            id="infrastructure"
            className="rounded-md border border-[#252B38] bg-[#10131B] p-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E9B45D]">
              <Server className="h-4 w-4" />
              <span>AWS, Puppet & Nagios</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[#F3F4F8]">
              Three-Node Production Topology
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
              <div className="rounded border border-[#252B38] bg-[#0D1017] p-3.5">
                <p className="font-mono font-semibold text-[#8B7CFF]">
                  INSTANCE 1: MASTER
                </p>
                <p className="mt-1 text-[#929AAA]">
                  Puppet Server managing package state, Apache reverse proxy,
                  systemd unit files, and agent convergence.
                </p>
              </div>
              <div className="rounded border border-[#252B38] bg-[#0D1017] p-3.5">
                <p className="font-mono font-semibold text-[#5B9DFF]">
                  INSTANCE 2: CLIENT1
                </p>
                <p className="mt-1 text-[#929AAA]">
                  CodeForge App Node running Next.js, FastAPI, PostgreSQL,
                  Docker execution worker, and Apache TLS/reverse proxy.
                </p>
              </div>
              <div className="rounded border border-[#252B38] bg-[#0D1017] p-3.5">
                <p className="font-mono font-semibold text-[#35C98A]">
                  INSTANCE 3: CLIENT2
                </p>
                <p className="mt-1 text-[#929AAA]">
                  Nagios Core + Plugins server checking CLIENT1 HTTP, API
                  `/health`, worker status, CPU, RAM, and disk thresholds.
                </p>
              </div>
            </div>
          </section>

          <section
            id="terms"
            className="rounded-md border border-[#252B38] bg-[#10131B] p-6"
          >
            <h2 className="text-base font-semibold text-[#F3F4F8]">
              Acceptable Use
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#929AAA]">
              CodeForge execution containers are intended for software
              development, learning, algorithm prototyping, and educational
              evaluation. Resource-exhaustion attacks, fork bombs, and attempts
              to probe host services are blocked by kernel cgroups and seccomp
              profiles.
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
