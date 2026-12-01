import { useRef, useState } from "react";
import {
  Moon,
  Sun,
  Download,
  Upload,
  RotateCcw,
  Languages,
  Clock,
  Database,
  Info,
  Palette,
  Volume2,
  VolumeX,
} from "lucide-react";
import Panel from "../components/Panel.jsx";
import { ConfirmDialog } from "../components/Modal.jsx";
import { useApp } from "../context/AppContext.jsx";
import { storageSize } from "../utils/stats.js";
import { LANGS } from "../utils/i18n.js";

const ACCENT_SWATCHES = [
  { id: "purple", color: "#8B5CF6", key: "accent_purple" },
  { id: "blue", color: "#6366F1", key: "accent_blue" },
  { id: "cyan", color: "#22D3EE", key: "accent_cyan" },
];

function Row({ icon: Icon, title, desc, control }) {
  return (
    <div className="flex items-center gap-3.5 px-4 py-3.5 seam-b last:seam-b-0">
      <span
        className="flex h-8 w-8 flex-none items-center justify-center rounded-lg"
        style={{ background: "var(--accent-soft)", color: "var(--c-accent)" }}
        aria-hidden="true"
      >
        <Icon size={15.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-medium text-ink">{title}</div>
        {desc && <div className="mt-0.5 text-[11.5px] leading-snug text-mute">{desc}</div>}
      </div>
      <div className="flex flex-none items-center gap-2">{control}</div>
    </div>
  );
}

export default function Settings() {
  const { t, prefs, setPref, exportData, importData, resetAll, tasks, toast } = useApp();
  const [resetOpen, setResetOpen] = useState(false);
  const fileRef = useRef(null);
  const bytes = storageSize();
  const kb = (bytes / 1024).toFixed(1);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importData(String(reader.result || ""));
    reader.onerror = () => toast("danger", t("error"), t("import_bad"));
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="anim-rise">
        <div className="legend">{t("prefs_local")}</div>
        <h2 className="display mt-1.5 text-[25px] font-bold leading-none tracking-tight text-ink">
          {t("set_title")}
        </h2>
        <p className="mt-1.5 text-[13px] text-mute">{t("set_sub")}</p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {/* ---------------- appearance ---------------- */}
        <Panel className="anim-rise" label={t("sec_appearance")} title={t("appearance")} bodyClass="">
          <Row
            icon={prefs.theme === "dark" ? Moon : Sun}
            title={t("theme")}
            desc={prefs.theme === "dark" ? t("theme_dark") : t("theme_light")}
            control={
              <div className="segmented" role="group" aria-label={t("theme")}>
                <button aria-pressed={prefs.theme === "dark"} onClick={() => setPref("theme", "dark")}>
                  <Moon size={13} /> {t("theme_dark")}
                </button>
                <button aria-pressed={prefs.theme === "light"} onClick={() => setPref("theme", "light")}>
                  <Sun size={13} /> {t("theme_light")}
                </button>
              </div>
            }
          />
          <Row
            icon={Palette}
            title={t("accent")}
            desc={t(`accent_${prefs.accent}`)}
            control={
              <div className="flex items-center gap-2" role="group" aria-label={t("accent")}>
                {ACCENT_SWATCHES.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setPref("accent", a.id)}
                    aria-label={t(a.key)}
                    aria-pressed={prefs.accent === a.id}
                    className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                    style={{
                      background: a.color,
                      borderColor: prefs.accent === a.id ? "var(--c-ink)" : "transparent",
                      boxShadow: prefs.accent === a.id ? "0 0 0 2px var(--c-plate)" : "none",
                    }}
                  />
                ))}
              </div>
            }
          />
          <Row
            icon={Volume2}
            title={t("sound_label")}
            desc={prefs.sound ? t("state_on") : t("state_off")}
            control={
              <button
                className="switch"
                role="switch"
                aria-checked={prefs.sound}
                aria-label={t("sound_label")}
                onClick={() => setPref("sound", !prefs.sound)}
              />
            }
          />
        </Panel>

        {/* ---------------- regional ---------------- */}
        <Panel className="anim-rise" label={t("sec_regional")} title={t("language")} bodyClass="">
          <Row
            icon={Languages}
            title={t("language")}
            desc={LANGS.find((l) => l.id === prefs.lang)?.label}
            control={
              <div className="segmented" role="group" aria-label={t("language")}>
                {LANGS.map((l) => (
                  <button key={l.id} aria-pressed={prefs.lang === l.id} onClick={() => setPref("lang", l.id)}>
                    {l.short}
                  </button>
                ))}
              </div>
            }
          />
          <Row
            icon={Clock}
            title={t("clock_format")}
            desc={prefs.clock24 ? t("clock_24") : t("clock_12")}
            control={
              <div className="segmented" role="group" aria-label={t("clock_format")}>
                <button aria-pressed={prefs.clock24} onClick={() => setPref("clock24", true)} className="num">
                  24H
                </button>
                <button aria-pressed={!prefs.clock24} onClick={() => setPref("clock24", false)} className="num">
                  12H
                </button>
              </div>
            }
          />
          <Row
            icon={Info}
            title={t("about")}
            desc={t("about_body")}
            control={<span className="tag">v1.0.0</span>}
          />
        </Panel>

        {/* ---------------- data ---------------- */}
        <Panel
          className="anim-rise lg:col-span-2"
          label={t("sec_data")}
          title={t("data")}
          sub={t("data_sub")}
          bodyClass=""
        >
          <div className="grid grid-cols-1 gap-0 md:grid-cols-3">
            <div className="p-4 seam-b md:border-e md:seam-b-0" style={{ borderInlineEnd: "1px solid var(--c-hair)" }}>
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-lg"
                  style={{ background: "var(--accent-soft)", color: "var(--c-accent)" }}
                >
                  <Download size={15.5} />
                </span>
                <div>
                  <div className="text-[13px] font-medium text-ink">{t("export_json")}</div>
                  <div className="text-[11.5px] text-mute">
                    {tasks.length} tasks · {kb} KB
                  </div>
                </div>
              </div>
              <button className="btn mt-3.5 w-full" onClick={exportData}>
                <Download size={14} /> {t("export_json")}
              </button>
            </div>

            <div className="p-4 seam-b md:border-e" style={{ borderInlineEnd: "1px solid var(--c-hair)" }}>
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-lg"
                  style={{ background: "var(--accent-soft)", color: "var(--c-accent)" }}
                >
                  <Upload size={15.5} />
                </span>
                <div>
                  <div className="text-[13px] font-medium text-ink">{t("import_json")}</div>
                  <div className="text-[11.5px] text-mute">{t("import_replaces")}</div>
                </div>
              </div>
              <button className="btn mt-3.5 w-full" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> {t("import_json")}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={onFile}
                aria-label={t("import_json")}
                tabIndex={-1}
              />
            </div>

            <div className="p-4">
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-lg"
                  style={{ background: "color-mix(in srgb, var(--c-fault) 16%, transparent)", color: "var(--c-fault)" }}
                >
                  <RotateCcw size={15.5} />
                </span>
                <div>
                  <div className="text-[13px] font-medium text-ink">{t("reset_app")}</div>
                  <div className="text-[11.5px] text-mute">{t("reset_desc")}</div>
                </div>
              </div>
              <button className="btn btn-danger mt-3.5 w-full" onClick={() => setResetOpen(true)}>
                <RotateCcw size={14} /> {t("reset_app")}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 seam-t">
            <span className="legend inline-flex items-center gap-1.5">
              <Database size={12} /> {t("storage")}
            </span>
            <span className="num text-[12.5px] text-ink">{kb} KB</span>
            <div className="h-[5px] min-w-[120px] flex-1 overflow-hidden rounded-full" style={{ background: "color-mix(in srgb, var(--c-mute) 18%, transparent)" }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, Math.max(3, (bytes / 512000) * 100))}%`,
                  background: "linear-gradient(90deg, var(--c-accent), var(--c-signal))",
                }}
              />
            </div>
            <span className="num text-[11px] text-mute2">{t("storage_quota")}</span>
          </div>
        </Panel>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetAll}
        title={t("reset_title")}
        message={t("reset_msg")}
        confirmLabel={t("reset_confirm")}
        cancelLabel={t("cancel")}
      />
      <span hidden>{t("common_loading")}</span>
    </div>
  );
}
