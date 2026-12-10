"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound, Keyboard, Palette, Save, Sliders, User as UserIcon } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Button";
import { LoadingState, useToast } from "@/components/ui/Feedback";
import { LANGUAGE_LIST } from "@/lib/languages";
import { getStoredUser, settingsService } from "@/services/apiClient";
import { DEFAULT_USER_SETTINGS } from "@/services/mockData";
import { LanguageId, User, UserSettings } from "@/types";

export default function SettingsPage() {
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);

  useEffect(() => {
    settingsService.get().then((loaded) => {
      setUser(getStoredUser());
      setSettings(loaded);
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const saved = await settingsService.save(settings);
    setSettings(saved);
    setSaving(false);
    notify({
      variant: "success",
      title: "Settings saved",
      description: "Editor and workspace preferences updated.",
    });
  };

  return (
    <AppShell>
      <PageHeader
        title="User Settings"
        description="Configure your profile, Monaco editor preferences, keyboard shortcuts, and account security."
        actions={
          <PrimaryButton
            size="sm"
            loading={saving}
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={handleSave}
          >
            Save Preferences
          </PrimaryButton>
        }
      />

      {loading ? (
        <LoadingState label="Loading preferences..." />
      ) : (
        <form onSubmit={handleSave} className="mt-6 space-y-6 max-w-4xl">
          {/* Profile */}
          <section className="rounded-md border border-[#252B38] bg-[#10131B] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B7CFF]">
              <UserIcon className="h-4 w-4" />
              <span>Profile</span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#929AAA]">
                  Display Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={user?.name ?? "Guest Developer"}
                  className="w-full rounded border border-[#252B38] bg-[#0D1017] px-3 py-2 text-xs text-[#F3F4F8]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#929AAA]">
                  Email Address
                </label>
                <input
                  type="email"
                  readOnly
                  value={user?.email ?? "Not signed in"}
                  className="w-full rounded border border-[#252B38] bg-[#0D1017] px-3 py-2 text-xs text-[#F3F4F8]"
                />
              </div>
            </div>
          </section>

          {/* Appearance */}
          <section className="rounded-md border border-[#252B38] bg-[#10131B] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B9DFF]">
              <Palette className="h-4 w-4" />
              <span>Appearance</span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#F3F4F8]">
                  Workspace Interface Theme
                </p>
                <p className="text-[11px] text-[#929AAA]">
                  CodeForge uses a low-glare dark workspace optimized for long
                  coding sessions.
                </p>
              </div>
              <span className="rounded border border-[#252B38] bg-[#141923] px-3 py-1.5 font-mono text-xs text-[#F3F4F8]">
                Dark (#090B10)
              </span>
            </div>
          </section>

          {/* Editor Preferences */}
          <section className="rounded-md border border-[#252B38] bg-[#10131B] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#35C98A]">
              <Sliders className="h-4 w-4" />
              <span>Editor Preferences</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="default-lang"
                  className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
                >
                  Default Programming Language
                </label>
                <select
                  id="default-lang"
                  value={settings.defaultLanguage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultLanguage: e.target.value as LanguageId,
                    })
                  }
                  className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8]"
                >
                  {LANGUAGE_LIST.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.version})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="editor-theme"
                  className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
                >
                  Editor Theme
                </label>
                <select
                  id="editor-theme"
                  value={settings.theme}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      theme: e.target.value as UserSettings["theme"],
                    })
                  }
                  className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8]"
                >
                  <option value="codeforge-dark">CodeForge Dark</option>
                  <option value="vs-dark">VS Dark</option>
                  <option value="hc-black">High Contrast Black</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="font-size"
                  className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
                >
                  Font Size ({settings.editorFontSize}px)
                </label>
                <input
                  id="font-size"
                  type="range"
                  min={11}
                  max={20}
                  value={settings.editorFontSize}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      editorFontSize: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#8B7CFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="tab-size"
                  className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
                >
                  Tab Size
                </label>
                <select
                  id="tab-size"
                  value={settings.tabSize}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      tabSize: Number(e.target.value),
                    })
                  }
                  className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8]"
                >
                  <option value={2}>2 spaces</option>
                  <option value={4}>4 spaces</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-6 border-t border-[#252B38] pt-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.wordWrap}
                  onChange={(e) =>
                    setSettings({ ...settings, wordWrap: e.target.checked })
                  }
                  className="accent-[#8B7CFF]"
                />
                <span className="text-[#F3F4F8]">Enable Word Wrap</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.minimap}
                  onChange={(e) =>
                    setSettings({ ...settings, minimap: e.target.checked })
                  }
                  className="accent-[#8B7CFF]"
                />
                <span className="text-[#F3F4F8]">Show Code Minimap</span>
              </label>
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section className="rounded-md border border-[#252B38] bg-[#10131B] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E9B45D]">
              <Keyboard className="h-4 w-4" />
              <span>Keyboard Shortcuts</span>
            </div>
            <div className="mt-4 divide-y divide-[#252B38] text-xs">
              {[
                ["Run active program", "Ctrl / Cmd + Enter"],
                ["Save active project", "Ctrl / Cmd + S"],
                ["Find & Replace", "Ctrl / Cmd + F / H"],
                ["Format document", "Shift + Alt + F"],
              ].map(([action, combo]) => (
                <div
                  key={action}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="text-[#929AAA]">{action}</span>
                  <kbd className="rounded border border-[#252B38] bg-[#141923] px-2 py-0.5 font-mono text-[11px] text-[#F3F4F8]">
                    {combo}
                  </kbd>
                </div>
              ))}
            </div>
          </section>

          {/* Account Security */}
          <section className="rounded-md border border-[#252B38] bg-[#10131B] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F16B76]">
              <KeyRound className="h-4 w-4" />
              <span>Account Security</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#F3F4F8]">
                  Password & Session Management
                </p>
                <p className="text-[11px] text-[#929AAA]">
                  Passwords are hashed server-side using PBKDF2 / bcrypt with
                  JWT bearer tokens.
                </p>
              </div>
              <Link href="/forgot-password">
                <SecondaryButton size="sm">Reset Password</SecondaryButton>
              </Link>
            </div>
          </section>
        </form>
      )}
    </AppShell>
  );
}
