"use client";

import { useEffect, useMemo, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { sampleEmails } from "@/data/sampleEmails";
import { AgentInsights, formatTimestamp } from "@/lib/emailAgent";

type EmailDraft = {
  id: string;
  from: string;
  subject: string;
  body: string;
  receivedAt: string;
  headers?: Record<string, string>;
};

type ProfileState = {
  displayName: string;
  role: string;
  company: string;
  signature: string;
  availability: string;
  escalationContact: string;
  tone: "formal" | "warm" | "concise";
};

type PreferencesState = {
  autoSendImportantReplies: boolean;
  scheduleWindow: string;
  unsubscribeStrategy: "link" | "email" | "both";
};

type AgentResult = {
  insights: AgentInsights[];
  plan: {
    generatedAt: string;
    stats: {
      total: number;
      important: number;
      marketing: number;
      autoRepliesReady: number;
      unsubscribeQueue: number;
    };
    plan: string[];
  };
};

const defaultProfile: ProfileState = {
  displayName: "Alex Morgan",
  role: "Head of Strategic Partnerships",
  company: "Stratus Analytics",
  signature: "Alex Morgan\nHead of Strategic Partnerships | Stratus Analytics\n+1 (415) 218-9082",
  availability: "the next business day",
  escalationContact: "Priya Singh (VP, Delivery)",
  tone: "formal",
};

const defaultPreferences: PreferencesState = {
  autoSendImportantReplies: true,
  scheduleWindow: "Weekdays 8 AM – 6 PM",
  unsubscribeStrategy: "both",
};

const toneCopy = {
  formal: "Precise and executive-ready. Uses structured sign-offs.",
  warm: "Balances professionalism with friendly rapport.",
  concise: "Direct and actionable. Great for ops-heavy inboxes.",
};

export default function Home() {
  const [profile, setProfile] = useState<ProfileState>(defaultProfile);
  const [preferences, setPreferences] = useState<PreferencesState>(defaultPreferences);
  const [emails, setEmails] = useState<EmailDraft[]>(sampleEmails);
  const [draftEmail, setDraftEmail] = useState<EmailDraft>({
    id: "",
    from: "",
    subject: "",
    body: "",
    receivedAt: new Date().toISOString(),
  });
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedProfile = window.localStorage.getItem("agent-profile");
    const storedPreferences = window.localStorage.getItem("agent-preferences");
    const storedEmails = window.localStorage.getItem("agent-emails");

    if (storedProfile) {
      setProfile(JSON.parse(storedProfile));
    }
    if (storedPreferences) {
      setPreferences(JSON.parse(storedPreferences));
    }
    if (storedEmails) {
      try {
        const parsed = JSON.parse(storedEmails);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEmails(parsed);
        }
      } catch (err) {
        console.warn("Failed to parse stored emails", err);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("agent-profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    window.localStorage.setItem("agent-preferences", JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    window.localStorage.setItem("agent-emails", JSON.stringify(emails));
  }, [emails]);

  const stats = useMemo(() => {
    if (!result) {
      return {
        total: emails.length,
        important: emails.filter((email) => email.subject.toLowerCase().includes("contract") || email.subject.toLowerCase().includes("due")).length,
        marketing: emails.filter((email) => email.subject.toLowerCase().includes("newsletter") || email.subject.toLowerCase().includes("promo") || email.subject.toLowerCase().includes("offer")).length,
      };
    }

    return result.plan.stats;
  }, [emails, result]);

  async function runAgent() {
    setIsRunning(true);
    setError(null);
    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profile,
          preferences,
          emails,
        }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Request failed");
      }

      const payload = (await response.json()) as AgentResult;
      setResult(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsRunning(false);
    }
  }

  function resetToSampleInbox() {
    setEmails(sampleEmails);
    setResult(null);
  }

  function handleAddEmail() {
    if (!draftEmail.from || !draftEmail.subject || !draftEmail.body) {
      setError("Fill all email fields before adding.");
      return;
    }

    const newEmail = {
      ...draftEmail,
      id: draftEmail.id || `email-${Date.now()}`,
      receivedAt: draftEmail.receivedAt || new Date().toISOString(),
    };

    setEmails((prev) => [newEmail, ...prev]);
    setDraftEmail({
      id: "",
      from: "",
      subject: "",
      body: "",
      receivedAt: new Date().toISOString(),
    });
    setError(null);
  }

  function removeEmail(id: string) {
    setEmails((prev) => prev.filter((email) => email.id !== id));
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-16 space-y-16">
      <section className="relative overflow-hidden rounded-[28px] glass p-10">
        <div className="absolute top-[-80px] left-[20%] blur-orb w-[240px] h-[240px] bg-[#38bdf8] opacity-60" />
        <div className="absolute bottom-[-120px] right-[18%] blur-orb w-[320px] h-[320px] bg-[#6366f1] opacity-50" />
        <div className="relative space-y-5">
          <div className="pill">Agentic Inbox Architect</div>
          <h1 className="text-4xl md:text-5xl font-semibold gradient-text leading-tight max-w-2xl">
            Operate a white-glove inbox concierge that replies to deals and shuts down marketing noise automatically.
          </h1>
          <p className="text-muted max-w-3xl text-lg leading-relaxed">
            Connect your high-stakes inbox, triage signals, and deploy formal responses without breaking tone. Marketing blasts are silenced via automated unsubscribe workflows tailored to your compliance policy.
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="badge">Formal executive reply intelligence</span>
            <span className="badge">Autonomous unsubscribe engine</span>
            <span className="badge">Audit-ready action plans</span>
          </div>
          <div className="flex flex-wrap gap-6 pt-2 text-sm text-muted">
            <div>• SLA aware sending windows</div>
            <div>• CRM escalation hooks</div>
            <div>• List-Unsubscribe detection</div>
          </div>
        </div>
      </section>

      <section className="grid-2 items-start">
        <ProfilePanel profile={profile} onChange={setProfile} preferences={preferences} onPreferencesChange={setPreferences} />
        <InboxPanel
          emails={emails}
          onAddEmail={handleAddEmail}
          onRemoveEmail={removeEmail}
          draftEmail={draftEmail}
          onDraftChange={setDraftEmail}
          onResetSample={resetToSampleInbox}
        />
      </section>

      <section className="glass rounded-[28px] p-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Autonomous Actions</h2>
            <p className="text-muted text-sm">Run the agent to generate ready-to-send replies and unsubscribe instructions.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-muted">
              {stats.total} emails • {stats.important} potential priority • {stats.marketing} marketing leads
            </div>
            <button
              className="rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 text-white px-6 py-2.5 text-sm font-semibold shadow-soft disabled:opacity-40 disabled:cursor-not-allowed transition"
              onClick={runAgent}
              disabled={isRunning || emails.length === 0}
            >
              {isRunning ? "Running agent…" : "Run inbox agent"}
            </button>
          </div>
        </header>
        {error && <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/40 px-4 py-3 rounded-xl">{error}</div>}
        {result && <AgentOutput result={result} emails={emails} profile={profile} preferences={preferences} />}
        {!result && !error && (
          <div className="text-muted text-sm border border-dashed border-slate-500/40 rounded-2xl p-8">
            Configure your profile, import emails, and run the agent. You&rsquo;ll receive a compliance-ready action plan with replies and unsubscribe steps.
          </div>
        )}
      </section>

      <IntelligencePanel result={result} preferences={preferences} />
    </main>
  );
}

type ProfilePanelProps = {
  profile: ProfileState;
  onChange: (profile: ProfileState) => void;
  preferences: PreferencesState;
  onPreferencesChange: (preferences: PreferencesState) => void;
};

function ProfilePanel({ profile, onChange, preferences, onPreferencesChange }: ProfilePanelProps) {
  function updateField(key: keyof ProfileState, value: string) {
    onChange({ ...profile, [key]: value });
  }

  function updatePreference(key: keyof PreferencesState, value: string | boolean) {
    onPreferencesChange({ ...preferences, [key]: value });
  }

  return (
    <div className="glass rounded-[28px] p-8 space-y-8">
      <header className="space-y-2">
        <h2 className="text-2xl font-semibold">Executive Persona</h2>
        <p className="text-muted text-sm">The agent mirrors this profile when replying to important stakeholders.</p>
      </header>

      <div className="space-y-4">
        <label className="space-y-2 block">
          <span className="text-sm text-muted">Display name</span>
          <input
            value={profile.displayName}
            onChange={(event) => updateField("displayName", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </label>
        <label className="space-y-2 block">
          <span className="text-sm text-muted">Role & domain</span>
          <input
            value={profile.role}
            onChange={(event) => updateField("role", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </label>
        <label className="space-y-2 block">
          <span className="text-sm text-muted">Company or business unit</span>
          <input
            value={profile.company}
            onChange={(event) => updateField("company", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </label>
        <label className="space-y-2 block">
          <span className="text-sm text-muted">Escalate to</span>
          <input
            value={profile.escalationContact}
            onChange={(event) => updateField("escalationContact", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </label>
        <label className="space-y-2 block">
          <span className="text-sm text-muted">Availability promise</span>
          <input
            value={profile.availability}
            onChange={(event) => updateField("availability", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </label>
        <label className="space-y-2 block">
          <span className="text-sm text-muted">Email signature</span>
          <textarea
            value={profile.signature}
            onChange={(event) => updateField("signature", event.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 subtle-scrollbar"
          />
        </label>
      </div>

      <div className="space-y-4">
        <span className="section-title block">Reply tone calibration</span>
        <div className="grid grid-cols-3 gap-3">
          {(["formal", "warm", "concise"] as const).map((tone) => (
            <button
              key={tone}
              onClick={() => updateField("tone", tone)}
              className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                profile.tone === tone
                  ? "border-sky-400 bg-sky-400/15 text-white"
                  : "border-white/10 bg-white/5 text-muted"
              }`}
            >
              <div className="font-semibold capitalize text-white">{tone}</div>
              <div className="text-xs text-muted pt-1">{toneCopy[tone]}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <span className="section-title block">Automation policy</span>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm space-y-4">
          <label className="flex items-center justify-between gap-3">
            <span className="text-muted">Auto-send formal replies</span>
            <input
              type="checkbox"
              checked={preferences.autoSendImportantReplies}
              onChange={(event) => updatePreference("autoSendImportantReplies", event.target.checked)}
              className="accent-sky-400 h-4 w-4"
            />
          </label>
          <label className="space-y-2 block">
            <span className="text-muted">Scheduling window</span>
            <input
              value={preferences.scheduleWindow}
              onChange={(event) => updatePreference("scheduleWindow", event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
            />
          </label>
          <div className="space-y-3">
            <span className="text-muted text-sm">Unsubscribe preference</span>
            <div className="flex gap-3 text-xs">
              {(["link", "email", "both"] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => updatePreference("unsubscribeStrategy", option)}
                  className={`rounded-full px-4 py-2 border transition ${
                    preferences.unsubscribeStrategy === option
                      ? "border-sky-400 bg-sky-400/15 text-white"
                      : "border-white/10 bg-white/5 text-muted"
                  }`}
                >
                  {option === "both" ? "Smart (link + email)" : option === "email" ? "Email requests" : "Link automation"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type InboxPanelProps = {
  emails: EmailDraft[];
  onAddEmail: () => void;
  onRemoveEmail: (id: string) => void;
  draftEmail: EmailDraft;
  onDraftChange: (draft: EmailDraft) => void;
  onResetSample: () => void;
};

function InboxPanel({ emails, onAddEmail, onRemoveEmail, draftEmail, onDraftChange, onResetSample }: InboxPanelProps) {
  return (
    <div className="glass rounded-[28px] p-8 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Inbox Stream</h2>
          <p className="text-muted text-sm">Inject messages for the agent to triage. Use the sample inbox to explore the workflow.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onResetSample}
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-wide text-muted hover:border-sky-400 hover:text-white transition"
          >
            Load sample inbox
          </button>
          <span className="rounded-full bg-white/10 px-4 py-2 text-xs text-muted">{emails.length} messages</span>
        </div>
      </header>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-5 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 block">
            <span className="text-sm text-muted">From</span>
            <input
              value={draftEmail.from}
              onChange={(event) => onDraftChange({ ...draftEmail, from: event.target.value })}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/30 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
              placeholder="Sender name <email@domain.com>"
            />
          </label>
          <label className="space-y-2 block">
            <span className="text-sm text-muted">Subject</span>
            <input
              value={draftEmail.subject}
              onChange={(event) => onDraftChange({ ...draftEmail, subject: event.target.value })}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/30 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
              placeholder="Request or announcement"
            />
          </label>
        </div>
        <label className="space-y-2 block">
          <span className="text-sm text-muted">Body</span>
          <textarea
            value={draftEmail.body}
            onChange={(event) => onDraftChange({ ...draftEmail, body: event.target.value })}
            rows={6}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/30 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 subtle-scrollbar"
            placeholder="Paste raw email content here..."
          />
        </label>
        <button
          onClick={onAddEmail}
          className="rounded-full bg-sky-400/20 border border-sky-400/30 px-4 py-2 text-xs uppercase tracking-wide text-white hover:bg-sky-400/30 transition"
        >
          Push message to stream
        </button>
      </div>

      <div className="space-y-4 max-h-[420px] overflow-y-auto subtle-scrollbar">
        {emails.map((email) => (
          <article key={email.id} className="soft-border rounded-3xl bg-white/5 p-5 shadow-sm space-y-3">
            <header className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">{email.subject}</h3>
                <p className="text-xs text-muted">{email.from}</p>
                <p className="text-[11px] text-muted">Received {formatTimestamp(email.receivedAt)}</p>
              </div>
              <button
                onClick={() => onRemoveEmail(email.id)}
                className="text-xs text-muted bg-white/5 px-3 py-1 rounded-full border border-white/10 hover:border-red-400 hover:text-red-300 transition"
              >
                Remove
              </button>
            </header>
            <p className="text-sm text-muted leading-relaxed whitespace-pre-line max-h-32 overflow-hidden">{email.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

type AgentOutputProps = {
  result: AgentResult;
  emails: EmailDraft[];
  profile: ProfileState;
  preferences: PreferencesState;
};

function AgentOutput({ result, emails, profile, preferences }: AgentOutputProps) {
  const emailIndex = useMemo(() => {
    const index = new Map<string, EmailDraft>();
    emails.forEach((email) => index.set(email.id, email));
    return index;
  }, [emails]);

  return (
    <Tabs.Root defaultValue="replies" className="space-y-6">
      <Tabs.List className="flex gap-4 rounded-full border border-white/15 bg-white/10 p-2 w-fit">
        <Tabs.Trigger value="replies" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-sky-400 data-[state=active]:text-white data-[state=inactive]:text-muted transition">
          Important replies
        </Tabs.Trigger>
        <Tabs.Trigger value="unsubscribe" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-sky-400 data-[state=active]:text-white data-[state=inactive]:text-muted transition">
          Marketing opt-outs
        </Tabs.Trigger>
        <Tabs.Trigger value="plan" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-sky-400 data-[state=active]:text-white data-[state=inactive]:text-muted transition">
          Runbook & metrics
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="replies" className="space-y-5">
        {result.insights.filter((insight) => insight.classification === "important").length === 0 ? (
          <div className="text-sm text-muted border border-dashed border-sky-400/40 rounded-2xl p-6">
            No critical messages detected in this batch. Upload a deal, contract, or diligence request to preview generated replies.
          </div>
        ) : (
          <div className="space-y-6">
            {result.insights
              .filter((insight) => insight.classification === "important")
              .map((insight) => {
                const email = emailIndex.get(insight.emailId);
                if (!email || !insight.suggestedReply) return null;
                return (
                  <div key={insight.emailId} className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
                    <header className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-semibold text-white">{email.subject}</h3>
                        <p className="text-sm text-muted">{email.from}</p>
                      </div>
                      <div className="text-xs text-muted">
                        Importance score {Math.round(insight.importanceScore)} / 100
                      </div>
                    </header>
                    <div className="grid md:grid-cols-2 gap-5">
                      <div className="space-y-3">
                        <span className="section-title">Agent summary</span>
                        <p className="text-sm text-muted leading-relaxed whitespace-pre-line">{insight.summary}</p>
                        <div className="text-xs text-muted">
                          Signals: {insight.reasons.join(", ")}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <span className="section-title">Reply drafted for {profile.displayName}</span>
                        <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 text-sm text-muted whitespace-pre-line subtle-scrollbar max-h-[220px] overflow-auto">
                          <div className="text-xs uppercase tracking-wide text-sky-200 pb-2">Subject</div>
                          <div className="text-white pb-4">{insight.suggestedReply.subject}</div>
                          <div className="text-xs uppercase tracking-wide text-sky-200 pb-2">Body</div>
                          {insight.suggestedReply.body}
                        </div>
                        <div className="text-xs text-muted bg-white/5 border border-white/10 rounded-xl px-4 py-2">
                          {insight.suggestedReply.sendWindow} • Follow-ups: {insight.suggestedReply.followUps.join(" → ")}
                        </div>
                        {insight.suggestedReply.escalationNeeded && (
                          <div className="text-xs text-amber-200">
                            Escalation triggered → {profile.escalationContact}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </Tabs.Content>

      <Tabs.Content value="unsubscribe" className="space-y-5">
        {result.insights.filter((insight) => insight.classification === "marketing").length === 0 ? (
          <div className="text-sm text-muted border border-dashed border-emerald-400/40 rounded-2xl p-6">
            No marketing blasts located. The agent will watch for List-Unsubscribe headers on future runs.
          </div>
        ) : (
          <div className="space-y-6">
            {result.insights
              .filter((insight) => insight.classification === "marketing")
              .map((insight) => {
                const email = emailIndex.get(insight.emailId);
                if (!email || !insight.unsubscribePlan) return null;
                return (
                  <div key={insight.emailId} className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
                    <header className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-semibold text-white">{email.subject}</h3>
                        <p className="text-sm text-muted">{email.from}</p>
                      </div>
                      <div className="text-xs text-muted">Unsubscribe method: {insight.unsubscribePlan.method}</div>
                    </header>
                    <div className="grid md:grid-cols-2 gap-5">
                      <div className="space-y-3">
                        <span className="section-title">Marketing signals</span>
                        <p className="text-sm text-muted leading-relaxed whitespace-pre-line">{insight.summary}</p>
                        <div className="text-xs text-muted">
                          Triggers: {insight.reasons.join(", ")}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <span className="section-title">Automation runbook</span>
                        <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 space-y-3 text-sm text-muted">
                          {insight.unsubscribePlan.target && (
                            <div>
                              <div className="text-xs uppercase tracking-wide text-emerald-200 pb-1">Target</div>
                              <div className="text-white break-all">{insight.unsubscribePlan.target}</div>
                            </div>
                          )}
                          <ul className="space-y-2 list-disc list-inside">
                            {insight.unsubscribePlan.instructions.map((instruction) => (
                              <li key={instruction}>{instruction}</li>
                            ))}
                          </ul>
                          {insight.unsubscribePlan.fallback && (
                            <div className="text-xs text-muted pt-2">Fallback: {insight.unsubscribePlan.fallback}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </Tabs.Content>

      <Tabs.Content value="plan" className="space-y-6">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
            <h3 className="text-xl font-semibold text-white">Execution metrics</h3>
            <div className="grid grid-cols-2 gap-4">
              <MetricBlock label="Total emails" value={result.plan.stats.total} />
              <MetricBlock label="Priority replies" value={result.plan.stats.important} />
              <MetricBlock label="Marketing filters" value={result.plan.stats.marketing} />
              <MetricBlock label="Auto replies staged" value={result.plan.stats.autoRepliesReady} />
            </div>
            <p className="text-xs text-muted">
              Generated {formatTimestamp(result.plan.generatedAt)} • Schedule window {preferences.scheduleWindow}
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
            <h3 className="text-xl font-semibold text-white">Action checklist</h3>
            <ol className="space-y-3 text-sm text-muted list-decimal list-inside">
              {result.plan.plan.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-3 text-sm text-muted">
          <h4 className="text-white text-lg font-semibold">Compliance audit log</h4>
          <p>
            Automatic replies honour the formal tone profile ({profile.tone}) and obey the sending window. Marketing automation logs the unsubscribe target and fallback path for GDPR documentation.
          </p>
          <p>
            Export agent outputs to CRM or ticketing tools using the API contract surfaced in <code>/api/agent</code>. Extend with IMAP listeners to ingest live threads and schedule the POST request on a cadence.
          </p>
        </div>
      </Tabs.Content>
    </Tabs.Root>
  );
}

type MetricBlockProps = {
  label: string;
  value: number;
};

function MetricBlock({ label, value }: MetricBlockProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/30 px-4 py-3 text-center">
      <div className="text-3xl font-semibold text-white">{value}</div>
      <div className="text-xs text-muted uppercase tracking-wide">{label}</div>
    </div>
  );
}

type IntelligencePanelProps = {
  result: AgentResult | null;
  preferences: PreferencesState;
};

function IntelligencePanel({ result, preferences }: IntelligencePanelProps) {
  return (
    <section className="glass rounded-[28px] p-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Automation Blueprint</h2>
          <p className="text-muted text-sm">Extend the agent with native integrations or cron-based processors.</p>
        </div>
        <div className="text-xs text-muted bg-white/5 px-4 py-2 rounded-full border border-white/10">
          Unsubscribe policy: {preferences.unsubscribeStrategy}
        </div>
      </header>

      <div className="grid-3">
        <BlueprintCard
          title="Live email ingestion"
          description="Use IMAP IDLE via IMAPFlow to stream new messages into the agent. Persist message metadata in Redis for debouncing before invoking the API."
          checklist={["Connect via OAuth2 or app passwords", "Normalize MIME → JSON payload", "Invoke /api/agent in batches"]}
        />
        <BlueprintCard
          title="Reply dispatcher"
          description="Bridge the generated replies to Nodemailer or the Gmail API. Respect send windows and cancellation rules before placing in the outbox queue."
          checklist={["Validate escalation routing", "Attach attachments if referenced", "Log send status to CRM"]}
        />
        <BlueprintCard
          title="Marketing suppression"
          description="Push unsubscribe targets into a suppression table. Periodically re-run to catch new senders and enforce compliance-ready audit trails."
          checklist={["Persist sender domains", "Record first + last seen", "Sync with marketing automation platform"]}
        />
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4 text-sm text-muted">
        <h3 className="text-lg font-semibold text-white">API contract excerpt</h3>
        <pre className="bg-slate-900/50 rounded-2xl p-4 text-xs text-muted subtle-scrollbar overflow-auto">
{`POST /api/agent
{
  profile: {
    displayName: string;
    role: string;
    company: string;
    signature: string;
    availability: string;
    escalationContact: string;
    tone: "formal" | "warm" | "concise";
  };
  preferences: {
    autoSendImportantReplies: boolean;
    scheduleWindow: string;
    unsubscribeStrategy: "link" | "email" | "both";
  };
  emails: Email[];
}`}        </pre>
        <p>
          Responses include drafted replies, unsubscribe instructions, and metrics for dashboard visualizations. The endpoint is stateless, making it safe to trigger from background jobs on Vercel cron or serverless queues.
        </p>
      </div>

      {result && (
        <div className="rounded-3xl border border-sky-400/30 bg-sky-400/10 p-6 text-sm text-sky-100">
          <h3 className="text-lg font-semibold text-white">Latest run snapshot</h3>
          <p>
            {result.plan.stats.important} priority conversations ready to send, {result.plan.stats.marketing} marketing threads suppressed. Next step: wire the dispatcher to fire via Vercel background functions or your in-house queue.
          </p>
        </div>
      )}
    </section>
  );
}

type BlueprintCardProps = {
  title: string;
  description: string;
  checklist: string[];
};

function BlueprintCard({ title, description, checklist }: BlueprintCardProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
      <div className="text-lg font-semibold text-white">{title}</div>
      <p className="text-sm text-muted leading-relaxed">{description}</p>
      <ul className="space-y-2 text-xs text-muted list-disc list-inside">
        {checklist.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
