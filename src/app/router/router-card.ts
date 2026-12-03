import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/**
 * /private/router.json behind Cloudflare Access, written every 5 minutes on costaserver by router-card.timer
 * (scripts/server/router-card.py in the costaserver repo), which measures from costaserver itself: pings to the
 * internet and a sweep of the LAN, no router login. The router UI cannot be framed and is reachable only at home,
 * so the card shows numbers and links the UI. No throughput: latency carries the 24 h line.
 */
export interface RouterStatus {
  updated: string;
  name: string;
  clients: { wifi: number | null; wired: number | null; guest: number | null };
  devices: { total: number | null; offline: number | null };
  wan: {
    isp?: string | null;
    uptimePct: number | null;
    latency: number | null;
    loss: number | null;
    at?: string | null;
  };
  history: { t: string | null; latency: number | null; maxLatency: number | null; loss: number | null }[];
  links: { label: string; url: string }[];
}

const REFRESH_MS = 60_000;
/** The timer writes every 5 minutes; older data means the collector is stuck */
const STALE_MS = 15 * 60_000;
const W = 300;
const H = 40;

@Component({
  selector: 'app-router-card',
  imports: [MatIcon],
  template: `@if (status(); as s) {
    <section class="router">
      <div class="head">
        <mat-icon>router</mat-icon>
        <h2 class="label">{{ s.name }}</h2>
        <span class="links">
          @for (link of s.links; track link.url) {
            <a class="text-btn" [href]="link.url" target="_blank" rel="noopener">{{ link.label }}<mat-icon>north_east</mat-icon></a>
          }
        </span>
      </div>
      <dl class="figures">
        <div><dt>Wi-Fi</dt><dd>{{ s.clients.wifi ?? '–' }}</dd></div>
        <div><dt>wired</dt><dd>{{ s.clients.wired ?? '–' }}</dd></div>
        <div><dt>latency</dt><dd>{{ s.wan.latency ?? '–' }}<small> ms</small></dd></div>
        <div [class.bad]="(s.wan.loss ?? 0) > 0"><dt>loss</dt><dd>{{ s.wan.loss ?? '–' }}<small> %</small></dd></div>
        <div [class.bad]="s.wan.uptimePct != null && s.wan.uptimePct < 100"><dt>WAN uptime</dt><dd>{{ s.wan.uptimePct ?? '–' }}<small> %</small></dd></div>
      </dl>
      @if (spark(); as p) {
        <svg class="spark" [attr.viewBox]="'0 0 ' + w + ' ' + h" preserveAspectRatio="none" aria-hidden="true">
          <path class="area" [attr.d]="p.area" />
          <path class="line" [attr.d]="p.line" />
        </svg>
        <span class="caption">Latency over the last 24 hours, peak {{ p.max }} ms{{ s.wan.isp ? ' · ' + s.wan.isp : '' }}</span>
      }
      <span class="updated" [class.stale]="stale()">{{ stale() ? 'Not updated since' : 'Updated' }} {{ time(s.updated) }}</span>
    </section>
  }`,
  styles: `
    :host { display: contents; }
    /* display: contents above makes the section itself the grid item; a card (surface, radius 18) of its own section */
    .router { grid-column: 1 / -1; margin-top: 14px; display: flex; flex-direction: column; gap: var(--space-16); padding: 18px 20px; border-radius: var(--radius-18); background: var(--surface); }
    .head { display: flex; align-items: center; gap: var(--space-12); }
    .head > mat-icon { color: var(--text-dim); }
    .label { font: var(--text-text-row); white-space: nowrap; }
    .links { display: inline-flex; flex-wrap: wrap; justify-content: flex-end; margin: -8px -12px -8px auto; }
    /* Figures in title-figure, their labels under them in text-micro, lowercase (costa Stats) */
    .figures { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--space-12); margin: 0; }
    .figures > div { display: flex; flex-direction: column-reverse; justify-content: flex-end; }
    dt { font: var(--text-text-micro); color: var(--text-dim); }
    dd { margin: 0; font: var(--text-title-figure); letter-spacing: 0.01em; font-variant-numeric: tabular-nums; }
    small { font: var(--text-text-sm); color: var(--text-dim); }
    .bad dd { color: var(--danger); }
    .spark { display: block; width: 100%; height: 40px; }
    .area { fill: color-mix(in srgb, var(--accent) 16%, transparent); }
    .line { fill: none; stroke: var(--accent); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
    .caption, .updated { font: var(--text-text-hint); color: var(--text-faint); }
    .caption { margin-top: -10px; }
    .updated.stale { color: var(--danger); }
    @media (max-width: 599px) { .figures { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: var(--space-16); } }
  `,
})
export class RouterCard {
  protected readonly status = signal<RouterStatus | null>(null);
  private readonly now = signal(Date.now());
  protected readonly w = W;
  protected readonly h = H;

  protected readonly stale = computed(() => {
    const s = this.status();
    return !!s && this.now() - Date.parse(s.updated) > STALE_MS;
  });

  /** Latency over the last 24 h as an SVG line and area, scaled to the peak */
  protected readonly spark = computed(() => {
    const points = (this.status()?.history ?? []).map((p) => p.latency).filter((v): v is number => v != null);
    if (points.length < 2) return null;
    const max = Math.max(...points, 1);
    const xy = points.map((v, i) => `${((i / (points.length - 1)) * W).toFixed(1)},${(H - (v / max) * (H - 2)).toFixed(1)}`);
    const line = 'M' + xy.join('L');
    return { line, area: `${line}L${W},${H}L0,${H}Z`, max: Math.round(max) };
  });

  constructor() {
    this.load();
    const timer = setInterval(() => {
      this.now.set(Date.now());
      if (document.visibilityState === 'visible') this.load();
    }, REFRESH_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected time(iso: string) {
    return new Date(iso).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' });
  }

  private async load() {
    try {
      const response = await fetch('/private/router.json', { redirect: 'manual', cache: 'no-store' });
      if (response.ok && response.headers.get('content-type')?.includes('json')) this.status.set(await response.json());
    } catch {
      // offline or signed out: keep the last numbers
    }
  }
}
