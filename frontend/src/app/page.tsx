import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Code2,
  Container,
  Cpu,
  FolderGit2,
  History,
  Layers,
  Lock,
  Terminal,
  Zap,
} from "lucide-react";
import { TopNavigation } from "@/components/layout/TopNavigation";
import { Logo } from "@/components/layout/Logo";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Button";
import { HeroEditorPreview } from "@/components/landing/HeroEditorPreview";
import { LANGUAGE_LIST } from "@/lib/languages";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#090B10] text-[#F3F4F8]">
      <TopNavigation />

      <main>
        {/* HERO SECTION — Editorial two-column layout */}
        <section className="relative border-b border-[#252B38]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="mb-5 inline-flex items-center gap-2 rounded border border-[#252B38] bg-[#10131B] px-2.5 py-1 text-[11px] font-medium text-[#929AAA]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#35C98A]" />
                  <span>Write. Run. Build. Repeat.</span>
                </div>

                <h1 className="text-3xl font-semibold tracking-tight text-[#F3F4F8] sm:text-5xl sm:leading-[1.08]">
                  Your code deserves a better playground.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#929AAA]">
                  Write, compile, and execute code in a powerful cloud-based
                  development environment. Everything you need to experiment,
                  learn, and build.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/playground">
                    <PrimaryButton
                      size="lg"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Open Playground
                    </PrimaryButton>
                  </Link>
                  <Link href="#languages">
                    <SecondaryButton size="lg">
                      Explore Languages
                    </SecondaryButton>
                  </Link>
                </div>

                <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[#252B38] pt-6">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#929AAA]">
                      Runtimes
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#F3F4F8]">
                      5 Languages
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#929AAA]">
                      Isolation
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#F3F4F8]">
                      Docker Sandbox
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#929AAA]">
                      Shortcuts
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#F3F4F8]">
                      Ctrl / Cmd + Enter
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6">
                <HeroEditorPreview />
              </div>
            </div>
          </div>
        </section>

        {/* SUPPORTED LANGUAGES */}
        <section
          id="languages"
          className="border-b border-[#252B38] bg-[#10131B]/40"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#8B7CFF]">
                  Supported Runtimes
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F4F8]">
                  Deterministic execution across five core languages.
                </h2>
              </div>
              <Link
                href="/examples"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B9DFF] hover:underline"
              >
                <span>Browse example programs</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-[#252B38] bg-[#252B38] sm:grid-cols-2 lg:grid-cols-5">
              {LANGUAGE_LIST.map((lang) => (
                <Link
                  key={lang.id}
                  href={`/playground?lang=${lang.id}`}
                  className="group flex flex-col justify-between bg-[#0D1017] p-5 transition-colors hover:bg-[#141923]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#252B38] bg-[#10131B] font-mono text-xs font-semibold"
                        style={{ color: lang.accentColor }}
                      >
                        {lang.shortName}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#35C98A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#35C98A]" />
                        Supported
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-semibold text-[#F3F4F8] group-hover:text-[#8B7CFF] transition-colors">
                      {lang.name}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#929AAA]">
                      {lang.runtimeLabel}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#252B38]/80 pt-3 text-[11px] text-[#929AAA]">
                    <span>{lang.compiled ? "Compiled" : "Interpreted"}</span>
                    <span className="font-mono text-[#F3F4F8] group-hover:translate-x-0.5 transition-transform">
                      Open →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES SECTION — Varied Editorial Bento Grid */}
        <section id="features" className="border-b border-[#252B38]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#8B7CFF]">
                Architecture & Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F4F8] sm:text-3xl">
                Built like an engineering tool, not a toy sandbox.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#929AAA]">
                Every layer of CodeForge is engineered for speed, isolation,
                and repeatable developer workflows.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Feature 1: Instant Execution (Wide Lead) */}
              <div className="flex flex-col justify-between rounded-md border border-[#252B38] bg-[#10131B] p-6 lg:col-span-7">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#8B7CFF]">
                    <Zap className="h-4 w-4" />
                    <span>01 / Instant Execution</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-[#F3F4F8]">
                    Isolated containers with predictable limits
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#929AAA]">
                    Submitted code runs inside ephemeral, non-root Docker
                    containers with network disabled, strict memory caps, PID
                    ceilings, and deterministic wall-clock timeouts.
                  </p>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#252B38] pt-4 font-mono text-xs">
                  <div>
                    <span className="text-[#929AAA]">Network</span>
                    <p className="mt-0.5 text-[#F3F4F8]">Disabled</p>
                  </div>
                  <div>
                    <span className="text-[#929AAA]">User</span>
                    <p className="mt-0.5 text-[#F3F4F8]">Non-root UID</p>
                  </div>
                  <div>
                    <span className="text-[#929AAA]">Cleanup</span>
                    <p className="mt-0.5 text-[#35C98A]">Auto-purged</p>
                  </div>
                </div>
              </div>

              {/* Feature 2: Multi-language Support */}
              <div className="rounded-md border border-[#252B38] bg-[#10131B] p-6 lg:col-span-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#5B9DFF]">
                  <Layers className="h-4 w-4" />
                  <span>02 / Multi-language Support</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-[#F3F4F8]">
                  Switch compilers in one keystroke
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#929AAA]">
                  Test algorithms in Python 3.12, benchmark memory layouts in C
                  or C++20, verify types in OpenJDK 21, or prototype in Node 20.
                </p>
                <div className="mt-5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {LANGUAGE_LIST.map((l) => (
                    <span
                      key={l.id}
                      className="rounded border border-[#252B38] bg-[#141923] px-2 py-1 text-[#F3F4F8]"
                    >
                      {l.extension}
                    </span>
                  ))}
                </div>
              </div>

              {/* Feature 3: Powerful Code Editor */}
              <div className="rounded-md border border-[#252B38] bg-[#10131B] p-6 lg:col-span-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#35C98A]">
                  <Code2 className="h-4 w-4" />
                  <span>03 / Powerful Code Editor</span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#F3F4F8]">
                  Monaco engine with JetBrains Mono
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#929AAA]">
                  Full syntax highlighting, bracket matching, auto-indentation,
                  find & replace, custom dark theme, and resizable STDIN/output
                  panes.
                </p>
              </div>

              {/* Feature 4: Saved Projects */}
              <div className="rounded-md border border-[#252B38] bg-[#10131B] p-6 lg:col-span-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#E9B45D]">
                  <FolderGit2 className="h-4 w-4" />
                  <span>04 / Saved Projects</span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#F3F4F8]">
                  Organize files, snippets, and templates
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#929AAA]">
                  Persist multi-file projects, duplicate baselines, tag reusable
                  snippets, and launch curated examples directly into the
                  playground.
                </p>
              </div>

              {/* Feature 5 & 6 Combined Operational Strip */}
              <div className="rounded-md border border-[#252B38] bg-[#10131B] p-6 lg:col-span-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#8B7CFF]">
                  <History className="h-4 w-4" />
                  <span>05 & 06 / History & Cloud Workspace</span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#F3F4F8]">
                  Full execution logs & cloud preferences
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#929AAA]">
                  Inspect stdout, stderr, exit codes, and runtimes across every
                  past run while keeping your editor preferences synced.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="border-b border-[#252B38] bg-[#0D1017]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#8B7CFF]">
              Workflow
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F4F8]">
              From blank buffer to verified output in seconds.
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Write your code.",
                  desc: "Use the Monaco editor with JetBrains Mono, bracket matching, STDIN buffer, and keyboard shortcuts.",
                  icon: <Terminal className="h-4 w-4 text-[#8B7CFF]" />,
                },
                {
                  step: "02",
                  title: "Select your language.",
                  desc: "Pick Python, C, C++, Java, or JavaScript with zero local toolchain installation required.",
                  icon: <Cpu className="h-4 w-4 text-[#5B9DFF]" />,
                },
                {
                  step: "03",
                  title: "Run and inspect the output.",
                  desc: "Press Ctrl/Cmd + Enter to compile and execute inside an isolated container and review stdout, stderr, and exit code.",
                  icon: <Container className="h-4 w-4 text-[#35C98A]" />,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="border-t border-[#252B38] pt-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#8B7CFF]">
                      {item.step}
                    </span>
                    {item.icon}
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#F3F4F8]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#929AAA]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING / ACCESS */}
        <section id="pricing" className="border-b border-[#252B38]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#8B7CFF]">
                Plans
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F4F8]">
                Start free in the cloud sandbox.
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-md border border-[#252B38] bg-[#10131B] p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#F3F4F8]">
                      Developer Sandbox
                    </h3>
                    <span className="font-mono text-sm font-semibold text-[#F3F4F8]">
                      $0 / month
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#929AAA]">
                    Everything individual developers and students need for daily
                    coding and algorithm practice.
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[#252B38] pt-4 text-xs text-[#929AAA]">
                    <li className="flex items-center gap-2">
                      <Lock className="h-3.5 w-3.5 text-[#35C98A]" />
                      <span>All 5 sandboxed languages</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#35C98A]" />
                      <span>Saved projects, snippets & execution history</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-6">
                  <Link href="/register">
                    <SecondaryButton className="w-full">
                      Create Free Account
                    </SecondaryButton>
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-md border border-[#8B7CFF]/40 bg-[#10131B] p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#F3F4F8]">
                      Dedicated Infrastructure
                    </h3>
                    <span className="font-mono text-sm font-semibold text-[#8B7CFF]">
                      Self-Hosted
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#929AAA]">
                    Deploy CodeForge on your own AWS EC2 nodes with Puppet
                    configuration management and Nagios monitoring.
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[#252B38] pt-4 text-xs text-[#929AAA]">
                    <li className="flex items-center gap-2">
                      <Container className="h-3.5 w-3.5 text-[#8B7CFF]" />
                      <span>Custom resource quotas & Docker worker pools</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Terminal className="h-3.5 w-3.5 text-[#8B7CFF]" />
                      <span>Admin audit logs & Nagios health checks</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-6">
                  <Link href="/docs">
                    <PrimaryButton className="w-full">
                      Read Deployment Docs
                    </PrimaryButton>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="border-b border-[#252B38] bg-[#10131B]/50">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#F3F4F8] sm:text-3xl">
                Your next idea starts with a line of code.
              </h2>
              <p className="mt-2 text-sm text-[#929AAA]">
                Launch the CodeForge compiler workspace with zero setup.
              </p>
            </div>
            <Link href="/playground">
              <PrimaryButton
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Start Coding
              </PrimaryButton>
            </Link>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#090B10]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
            <div className="col-span-2">
              <Logo href="/" />
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#929AAA]">
                Write. Run. Build. Repeat. A cloud-based online compiler and
                developer workspace engineered for isolated execution.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F3F4F8]">
                Product
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#929AAA]">
                <li>
                  <Link href="/playground" className="hover:text-[#F3F4F8]">
                    Playground
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-[#F3F4F8]">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/projects" className="hover:text-[#F3F4F8]">
                    My Projects
                  </Link>
                </li>
                <li>
                  <Link href="/snippets" className="hover:text-[#F3F4F8]">
                    Code Snippets
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F3F4F8]">
                Resources
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#929AAA]">
                <li>
                  <Link href="/docs" className="hover:text-[#F3F4F8]">
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/examples" className="hover:text-[#F3F4F8]">
                    Explore Examples
                  </Link>
                </li>
                <li>
                  <Link href="/history" className="hover:text-[#F3F4F8]">
                    Execution History
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-[#F3F4F8]">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F3F4F8]">
                Legal & Social
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#929AAA]">
                <li>
                  <Link href="/docs#security" className="hover:text-[#F3F4F8]">
                    Sandbox Security
                  </Link>
                </li>
                <li>
                  <Link href="/docs#terms" className="hover:text-[#F3F4F8]">
                    Terms & Acceptable Use
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F3F4F8]"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F3F4F8]"
                  >
                    X / Twitter
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#252B38] pt-6 text-xs text-[#929AAA] sm:flex-row sm:items-center">
            <p>© 2026 CodeForge. All rights reserved.</p>
            <p className="font-mono text-[11px]">
              Next.js · FastAPI · Docker · Puppet · Nagios
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
