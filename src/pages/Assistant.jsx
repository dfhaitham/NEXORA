import { useEffect, useRef, useState } from "react";
import { Send, Bot, Trash2, Sparkles, User, ShieldCheck, Info } from "lucide-react";
import Panel from "../components/Panel.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApp } from "../context/AppContext.jsx";
import { SUGGESTIONS } from "../utils/assistant.js";
import { statsOf } from "../utils/stats.js";

export default function Assistant() {
  const { t, prefs, chat, sendChat, clearChat, typing, tasks, go } = useApp();
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const endRef = useRef(null);
  const suggestions = SUGGESTIONS[prefs.lang] || SUGGESTIONS.en;
  const st = statsOf(tasks);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
  }, [chat, typing]);

  const submit = (e) => {
    e.preventDefault();
    if (!draft.trim() || typing) return;
    sendChat(draft);
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="anim-rise flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="legend">{t("local_engine")}</div>
          <h2 className="display mt-1.5 text-[25px] font-bold leading-none tracking-tight text-ink">
            {t("asst_title")}
          </h2>
          <p className="mt-1.5 max-w-[62ch] text-[13px] text-mute">{t("asst_sub")}</p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="tag h-7 px-2.5"
            style={{ color: "var(--c-ok)", borderColor: "color-mix(in srgb, var(--c-ok) 40%, transparent)" }}
          >
            <ShieldCheck size={12} /> {t("offline")}
          </span>
          <button
            className="btn"
            onClick={() => (confirmClear ? clearChat() || setConfirmClear(false) : setConfirmClear(true))}
            onBlur={() => setConfirmClear(false)}
          >
            <Trash2 size={14} />
            {confirmClear ? t("confirm") : t("clear_chat")}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* ---------------- conversation ---------------- */}
        <Panel
          className="anim-rise flex min-h-[520px] flex-col"
          label={t("chat_session")}
          title={t("asst_title")}
          sub={`${t("messages_count").replace("{n}", chat.length)} · ${t("tasks_analysed").replace(
            "{n}",
            st.total
          )}`}
          bodyClass="flex min-h-0 flex-1 flex-col"
        >
          <div className="scroll-thin flex min-h-[300px] flex-1 flex-col gap-3.5 overflow-y-auto p-4">
            {chat.length === 0 && !typing && (
              <EmptyState
                icon={Sparkles}
                title={t("asst_hello").split("\n")[0]}
                message={t("asst_hello").split("\n").slice(1).join(" ")}
              />
            )}

            {chat.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "ai" && (
                  <span
                    className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-lg"
                    style={{ background: "var(--accent-soft)", color: "var(--c-accent)" }}
                    aria-hidden="true"
                  >
                    <Bot size={14} />
                  </span>
                )}
                <div
                  className={`max-w-[min(560px,85%)] px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    m.role === "user" ? "bubble-user" : "bubble-ai"
                  } ${m.role === "user" ? "text-white" : "text-ink"}`}
                >
                  <span className="whitespace-pre-line">{m.text}</span>
                </div>
                {m.role === "user" && (
                  <span
                    className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-lg"
                    style={{ background: "color-mix(in srgb, var(--c-mute) 16%, transparent)", color: "var(--c-mute)" }}
                    aria-hidden="true"
                  >
                    <User size={14} />
                  </span>
                )}
              </div>
            ))}

            {typing && (
              <div className="flex items-center gap-2.5" role="status" aria-live="polite">
                <span
                  className="flex h-7 w-7 flex-none items-center justify-center rounded-lg"
                  style={{ background: "var(--accent-soft)", color: "var(--c-accent)" }}
                >
                  <Bot size={14} />
                </span>
                <div className="bubble-ai flex items-center gap-1.5 px-3.5 py-3">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="ms-1.5 text-[11.5px] text-mute">{t("typing")}…</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* composer */}
          <form onSubmit={submit} className="flex items-center gap-2.5 p-3 seam-t">
            <label className="sr-only" htmlFor="chat-input">
              {t("asst_ph")}
            </label>
            <input
              id="chat-input"
              className="input flex-1"
              placeholder={t("asst_ph")}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoComplete="off"
            />
            <button
              type="submit"
              className="btn btn-primary h-[36px] w-[36px] px-0"
              disabled={!draft.trim() || typing}
              aria-label={t("send")}
            >
              <Send size={15} />
            </button>
          </form>
        </Panel>

        {/* ---------------- right rail ---------------- */}
        <div className="flex flex-col gap-3.5">
          <Panel
            className="anim-rise"
            label={t("prompts")}
            title={t("suggested")}
            bodyClass="p-2.5 flex flex-col gap-1.5"
          >
            {suggestions.map((s) => (
              <button
                key={s}
                className="plate plate-flat group flex items-start gap-2.5 p-2.5 text-start transition-transform hover:-translate-y-0.5"
                onClick={() => sendChat(s)}
                disabled={typing}
              >
                <span
                  className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-md"
                  style={{ background: "var(--accent-soft)", color: "var(--c-accent)" }}
                >
                  <Sparkles size={12} />
                </span>
                <span className="text-[12.5px] leading-snug text-ink group-hover:text-white">{s}</span>
              </button>
            ))}
          </Panel>

          <Panel
            className="anim-rise"
            label={t("disclosure")}
            title={t("how_it_works")}
            bodyClass="p-3.5"
          >
            <p className="text-[12px] leading-relaxed text-mute">{t("asst_disclaimer")}</p>
            <div className="mt-3 flex flex-col gap-2">
              {[
                [t("tasks_read"), `${st.total}`],
                [t("pending_tasks"), `${st.pending}`],
                [t("overdue_tasks"), `${st.overdue}`],
                [t("completion_short"), `${st.pct}%`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2">
                  <span className="legend">{k}</span>
                  <span className="num text-[12.5px] text-ink">{v}</span>
                </div>
              ))}
            </div>
            <button className="btn mt-3.5 w-full" onClick={() => go("stats")}>
              <Info size={14} /> {t("stat_title")}
            </button>
          </Panel>
        </div>
      </div>
    </div>
  );
}
