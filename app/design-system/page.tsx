import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Badge from "@/app/components/ui/Badge";
import Button from "@/app/components/ui/Button";
import Input from "@/app/components/ui/Field";
import s from "./design-system.module.css";

export const metadata: Metadata = {
    title: "Design system",
    robots: {index: false, follow: false},
};

const SECTIONS = ["foundations", "components", "conventions"];

const COLORS = [
    { name: "Background / Canvas", v: "--be-canvas" },
    { name: "Surface / Default", v: "--be-surface" },
    { name: "Surface / Subtle", v: "--be-surface-subtle" },
    { name: "Surface / Selected", v: "--be-surface-selected" },
    { name: "Navigation / Sidebar", v: "--be-nav-sidebar" },
    { name: "Action / Primary", v: "--be-action-primary" },
    { name: "Text / Primary", v: "--be-text-primary" },
    { name: "Text / Muted", v: "--be-text-muted" },
    { name: "Border / Subtle", v: "--be-border-subtle" },
    { name: "Border / Strong", v: "--be-border-strong" },
    { name: "Border / Input", v: "--be-border-input" },
];

const STATUS = [
    { name: "Success / Paid", note: "Settled bill, no balance", t: "--be-success-text", b: "--be-success-surface" },
    { name: "Warning / Partial", note: "Some payment recorded", t: "--be-warning-text", b: "--be-warning-surface" },
    { name: "Danger / Unpaid", note: "No payment recorded", t: "--be-danger-text", b: "--be-danger-surface" },
];

const TYPE = [
    { px: 22, wt: 500, role: "Figure", use: "Stat card values" },
    { px: 20, wt: 650, role: "Page heading", use: "One h1 per page" },
    { px: 15, wt: 600, role: "Section heading", use: "Card and list headings" },
    { px: 13, wt: 400, role: "Body", use: "Text, labels, buttons (600)" },
    { px: 12, wt: 400, role: "Caption", use: "Secondary copy, badges (600)" },
];

const SPACING = [4, 8, 12, 16, 20, 24, 32, 40];

const RADIUS = [
    { px: 8, label: "Controls" },
    { px: 10, label: "Insets" },
    { px: 12, label: "Cards and tables" },
    { px: 999, label: "Pill" },
];

const BUTTON_STATES = ["", "hover", "focus", "disabled"] as const;

const BUTTONS = [
    { variant: "primary", label: "Record payment", use: "One main task per section." },
    { variant: "secondary", label: "View bill", use: "Supporting actions." },
    { variant: "ghost", label: "Cancel", use: "Low-emphasis cancel." },
    { variant: "danger", label: "End assignment", use: "Actions that remove or end something." },
] as const;

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound(); // dev only

    return (
        <div className={s.page}>
        <div className={s.wrap}>
            <p className={s.meta}>Internal, dev only</p>
            <h1 className={s.h1}>BoardEase design system</h1>
            <p className={s.lead}>
            A warm, practical system for residential finances. These foundations document the
            existing BoardEase screens, not a new brand direction.
            </p>

            <nav className={s.nav} aria-label="Design system sections">
            {SECTIONS.map((id) => (
                <a key={id} href={`#${id}`} style={{ textTransform: "capitalize" }}>{id}</a>
            ))}
            </nav>

            {/* ---------- FOUNDATIONS ---------- */}
            <section id="foundations" className={s.section}>
            <h2 className={s.h2}>Foundations</h2>
            <p className={s.sub}>Declared once in globals.css as --be-* variables. Use the variable, never a hex value.</p>

            <h3 className={s.h2}>Semantic color</h3>
            <div className={`${s.grid} ${s.g5}`}>
                {COLORS.map((c) => (
                <div key={c.v}>
                    <div className={s.swatch} style={{ background: `var(${c.v})` }} />
                    <div className={s.swName}>{c.name}</div>
                    <div className={s.swHex}>{c.v}</div>
                </div>
                ))}
            </div>

            <div className={`${s.grid} ${s.g3}`} style={{ marginTop: 16 }}>
                {STATUS.map((c) => (
                <div key={c.name} className={s.status} style={{ background: `var(${c.b})`, color: `var(${c.t})` }}>
                    <strong>{c.name}</strong>
                    <div>{c.t} on {c.b}</div>
                    <div>{c.note}</div>
                </div>
                ))}
            </div>

            <h3 className={s.h2} style={{ marginTop: 32 }}>Typography: Inter Tight</h3>
            <div className={s.card}>
                {TYPE.map((t) => (
                <div key={t.role} className={s.typeRow}>
                    <span className={s.helper}>{t.px} / {t.wt}</span>
                    <span style={{ fontSize: t.px, fontWeight: t.wt }}>{t.role}</span>
                    <span className={s.helper}>{t.use}</span>
                </div>
                ))}
                <p className={s.note}>
                Currency: ₱ before the amount, comma grouping, two decimals (₱2,350.00).
                </p>
            </div>

            <div className={`${s.grid} ${s.g2}`} style={{ marginTop: 16 }}>
                <div className={s.card}>
                <h3 className={s.h2}>Spacing scale</h3>
                <div style={{ display: "flex", gap: 16, alignItems: "flex-end" }}>
                    {SPACING.map((n) => (
                    <div key={n} style={{ textAlign: "center" }}>
                        <div className={s.spacer} style={{ width: n, height: 40, margin: "0 auto" }} />
                        <div className={s.helper}>{n}</div>
                    </div>
                    ))}
                </div>
                <p className={s.note}>4 to 8 inline, 10 between cards, 12 to 14 card inset, 16 to 20 page inset.</p>
                </div>
                <div className={s.card}>
                <h3 className={s.h2}>Radius scale</h3>
                <div style={{ display: "flex", gap: 12 }}>
                    {RADIUS.map((r) => (
                    <div key={r.label} style={{ textAlign: "center" }}>
                        <div className={s.radiusBox} style={{ borderRadius: r.px, width: r.px === 999 ? 72 : 56 }} />
                        <div className={s.helper}>{r.px === 999 ? "Pill" : `${r.px} px`}</div>
                        <div className={s.helper}>{r.label}</div>
                    </div>
                    ))}
                </div>
                <p className={s.note}>1 px borders throughout. Flat by default; --be-shadow-raised is for menus only.</p>
                </div>
            </div>
            </section>

            {/* ---------- COMPONENTS ---------- */}
            <section id="components" className={s.section}>
            <h2 className={s.h2}>Components</h2>
            <p className={s.sub}>State samples are forced with classes so they show side by side. Real controls use :hover, :focus-visible and :disabled.</p>

            <h3 className={s.h2}>Actions &amp; interaction states</h3>
            <div className={s.card}>
                <div className={`${s.grid} ${s.g4}`} style={{ marginBottom: 12 }}>
                {["Default", "Hover", "Focus", "Disabled"].map((h) => (
                    <span key={h} className={s.stateHead}>{h.toUpperCase()}</span>
                ))}
                </div>
                {BUTTONS.map((b) => (
                <div key={b.variant} style={{ marginBottom: 16 }}>
                    <div className={s.helper} style={{ marginBottom: 8 }}>
                    <strong style={{ color: "var(--be-text-primary)" }}>{b.variant}</strong>: {b.use}
                    </div>
                    <div className={`${s.grid} ${s.g4}`}>
                    {BUTTON_STATES.map((st) => (
                        <div key={st}>
                        <Button
                            variant={b.variant}
                            className={st === "hover" || st === "focus" ? s[`${st}-${b.variant}`] ?? s[st] : undefined}
                            disabled={st === "disabled"}
                        >
                            {b.label}
                        </Button>
                        </div>
                    ))}
                    </div>
                </div>
                ))}
                <p className={s.note}>md is 32 px, lg is 40 px; 13 px / 600, 8 px radius. Focus: 2 px primary ring, 2 px gap.</p>
            </div>

            <h3 className={s.h2} style={{ marginTop: 32 }}>Labeled text fields</h3>
            <div className={s.card}>
                <div className={`${s.grid} ${s.g4}`}>
                {[
                    { state: "Default", help: "Use the email linked to your tenancy.", value: "maya.santos@email.com" },
                    { state: "Error", error: "Enter a valid email address.", value: "maya.santos@" },
                    { state: "Disabled", help: "Contact your owner to update this.", value: "maya.santos@email.com", dis: true },
                ].map((f) => (
                    <Input
                        key={f.state}
                        id={`email-${f.state}`}
                        label={`Email address (${f.state.toLowerCase()})`}
                        hint={f.help}
                        error={f.error}
                        defaultValue={f.value}
                        disabled={f.dis}
                    />
                ))}
                </div>
                <p className={s.note}>40 px inputs, 14 px text, 12 px inset. Never use placeholder text as a label.</p>
            </div>

            <div className={`${s.grid} ${s.g2}`} style={{ marginTop: 32 }}>
                <div>
                <h3 className={s.h2}>Billing status</h3>
                <div className={s.card}>
                    <div style={{ display: "flex", gap: 12 }}>
                    <Badge tone="paid">Paid</Badge>
                    <Badge tone="partial">Partial</Badge>
                    <Badge tone="unpaid">Unpaid</Badge>
                    <Badge tone="success">Available</Badge>
                    <Badge tone="neutral">Occupied</Badge>
                    </div>
                    <p className={s.note}>Always keep the word; never rely on the tint alone. Inform, don&apos;t imply an action.</p>
                </div>
                </div>

            </div>

            <div className={`${s.grid} ${s.g2}`} style={{ marginTop: 32 }}>
                <div>
                <h3 className={s.h2}>Checkbox</h3>
                <div className={s.card}>
                    <div style={{ display: "flex", gap: 24 }}>
                    <label className={s.checkRow}>
                        <span className={s.checkBox} />
                        Remember me
                    </label>
                    <label className={s.checkRow}>
                        <span className={`${s.checkBox} ${s.checkBoxOn}`} aria-hidden>✓</span>
                        Remember me
                    </label>
                    </div>
                    <p className={s.note}>18 px box · 4 px radius · 10 px gap, inside a 44 px labeled hit area.</p>
                </div>
                </div>

                <div>
                <h3 className={s.h2}>Filter chips</h3>
                <div className={s.card}>
                    <div className="filter-chips" role="group" aria-label="Filter by status">
                    <button type="button" className="filter-chip is-active" aria-pressed="true">All bills</button>
                    <button type="button" className="filter-chip" aria-pressed="false">Unpaid</button>
                    <button type="button" className="filter-chip" aria-pressed="false">Paid</button>
                    </div>
                    <p className={s.note}>Pressed state is exposed with aria-pressed.</p>
                </div>
                </div>
            </div>
            </section>

            {/* ---------- CONVENTIONS ---------- */}
            <section id="conventions" className={s.section}>
            <h2 className={s.h2}>Conventions</h2>
            <div className={s.card}>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7 }}>
                <li>Keep one primary action per task.</li>
                <li>Favor 1 px borders over shadows; hierarchy comes from spacing.</li>
                <li>Never rely on color alone: show Paid, Partial or Unpaid as text.</li>
                <li>Keep 40 px minimum targets at 900 px and below.</li>
                <li>Use the --be-* variables; a hex value in a component is a bug in the token layer.</li>
                </ul>
            </div>
            </section>
        </div>
        </div>
    );
}