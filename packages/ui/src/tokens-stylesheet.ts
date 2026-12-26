// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sharedDeclarations } from "./shared-declarations.js";
import { lightColors } from "./light-colors.js";
import { darkColors } from "./dark-colors.js";

export const tokensStylesheet = [
  `*, *::before, *::after { box-sizing: border-box; }`,
  `html, body { margin: 0; background: var(--og-color-bg); color: var(--og-color-fg); }`,
  `:root { ${sharedDeclarations} ${lightColors} }`,
  `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${darkColors} } }`,
  `:root[data-theme="dark"] { ${darkColors} }`,
  `@media (prefers-reduced-motion: reduce) { :root { --og-motion-duration-instant: 0.01ms; --og-motion-duration-fast: 0.01ms; --og-motion-duration-base: 0.01ms; --og-motion-duration-slow: 0.01ms; } *, *::before, *::after { animation-duration: var(--og-motion-duration-instant) !important; transition-duration: var(--og-motion-duration-instant) !important; animation-iteration-count: 1 !important; scroll-behavior: auto; } ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: var(--og-motion-duration-instant) !important; } }`,
  `@keyframes og-pulse { 50% { opacity: 0.35; } }`,
  `.og-pulse { animation: og-pulse var(--og-motion-duration-slow) var(--og-motion-ease-standard) infinite; }`,
  `.og-skeleton { position: relative; overflow: hidden; isolation: isolate; }`,
  `.og-skeleton::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, var(--og-color-skeleton-highlight), transparent); transform: translateX(-100%); animation: og-skeleton-sweep var(--og-motion-loop-skeleton) var(--og-motion-ease-standard) infinite; }`,
  `@keyframes og-skeleton-sweep { 60%, 100% { transform: translateX(100%); } }`,
  `@keyframes og-header-bell-badge-fade { from { opacity: 0; } }`,
  `.og-focusable:focus-visible { outline: var(--og-focus-ring-width) solid var(--og-color-accent); outline-offset: var(--og-focus-ring-offset); }`,
  `.og-entity-link-row { background: color-mix(in srgb, var(--og-color-surface) 80%, transparent); transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-entity-link-row:hover { background: var(--og-color-surface); }`,
  `.og-entity-link-row .og-entity-link-title { transition: color var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-entity-link-row:hover .og-entity-link-title { color: var(--og-entity-link-tone); }`,
  `.og-entity-link-arrow { opacity: 0.6; transition: opacity var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-entity-link-row:hover .og-entity-link-arrow { opacity: 1; }`,
  `.og-text-field-shell { position: relative; }`,
  `.og-text-field-shell .og-input { width: 100%; min-width: 0; padding: var(--og-space-2) var(--og-space-8); border: none; border-radius: var(--og-radius-md); background: var(--og-color-surface-low); box-shadow: inset 0 0 0 1px var(--og-color-outline); color: var(--og-color-fg); outline: none; font-family: var(--og-font-family-base); font-size: var(--og-font-size-body-md); line-height: var(--og-line-height-body-md); letter-spacing: var(--og-letter-spacing-body-md); }`,
  `.og-text-field-shell .og-input:focus { background: var(--og-color-surface); box-shadow: var(--og-elevation-focus); }`,
  `.og-text-field-shell.og-text-field-has-leading .og-input { padding-left: var(--og-space-9); }`,
  `.og-text-field-shell.og-text-field-has-trailing .og-input { padding-right: var(--og-space-10); }`,
  `.og-text-field-shell .og-input.og-text-field-mono { font-family: var(--og-font-family-mono); letter-spacing: 0.025em; }`,
  `.og-text-field-shell .og-input.og-text-field-title { border-radius: 0; padding: var(--og-space-1) 0; background: transparent; box-shadow: none; font-size: var(--og-font-size-headline-md); line-height: var(--og-line-height-headline-md); letter-spacing: var(--og-letter-spacing-headline-md); font-weight: var(--og-font-weight-semibold); }`,
  `.og-text-field-shell .og-input.og-text-field-title:focus { background: transparent; box-shadow: none; }`,
  `.og-text-field-shell .og-input.og-text-field-bare { padding: var(--og-space-1) 0; background: transparent; box-shadow: none; }`,
  `.og-text-field-shell .og-input.og-text-field-bare:focus { background: transparent; box-shadow: var(--og-elevation-focus); }`,
  `.og-text-field-invalid .og-input.og-text-field-title { box-shadow: 0 0 0 1px var(--og-color-danger); }`,
  `.og-select-field { width: 100%; min-width: 0; box-sizing: border-box; min-height: 2.25rem; padding: var(--og-space-2) var(--og-space-9) var(--og-space-2) var(--og-space-3); border: none; border-radius: var(--og-radius-md); background: var(--og-color-surface-low); box-shadow: inset 0 0 0 1px var(--og-color-outline); color: var(--og-color-fg); font-family: var(--og-font-family-base); font-size: var(--og-font-size-body-md); line-height: var(--og-line-height-body-md); letter-spacing: var(--og-letter-spacing-body-md); }`,
  `.og-textarea { min-height: 4.5rem; resize: vertical; }`,
  `.og-textarea.og-textarea-bare { border-radius: var(--og-radius-sm); padding: var(--og-space-1) 0; background: transparent; border: none; box-shadow: none; }`,
  `.og-textarea.og-textarea-bare:focus { background: transparent; box-shadow: var(--og-elevation-focus); }`,
  `.og-textarea.og-textarea-mono { font-family: var(--og-font-family-mono); }`,
  `.og-text-field-leading, .og-text-field-trailing { position: absolute; top: 50%; transform: translateY(-50%); display: flex; align-items: center; }`,
  `.og-text-field-leading { left: var(--og-space-8); pointer-events: none; }`,
  `.og-text-field-trailing { right: var(--og-space-2); }`,
  `.og-text-field-invalid .og-input { box-shadow: 0 0 0 1px var(--og-color-danger); }`,
  `.og-switch { appearance: none; position: relative; flex-shrink: 0; width: 2.25rem; height: 1.25rem; margin: 0; border-radius: 9999px; background: color-mix(in srgb, var(--og-color-muted) 35%, transparent); cursor: pointer; transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 1rem; height: 1rem; border-radius: 9999px; background: var(--og-color-surface); box-shadow: var(--og-elevation-1); transition: transform var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-switch:checked { background: var(--og-color-accent); }`,
  `.og-switch:checked::after { transform: translateX(1rem); }`,
  `.og-progress-fill { transition: width var(--og-motion-duration-fast) var(--og-motion-ease-standard), background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-floating-panel { transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit), border-radius var(--og-motion-duration-base) var(--og-motion-ease-standard); }`,
  `.og-floating-panel[data-state="open"] { animation: og-floating-panel-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }`,
  `.og-floating-panel[data-state="closed"] { opacity: 0; transform: scale(0.96); }`,
  `@keyframes og-floating-panel-in { from { opacity: 0; transform: scale(0.96); } }`,
  `.og-upload-queue-body { display: grid; grid-template-rows: 1fr; transition: grid-template-rows var(--og-motion-duration-base) var(--og-motion-ease-standard), visibility var(--og-motion-duration-base) var(--og-motion-ease-standard); }`,
  `.og-upload-queue-body[data-state="collapsed"] { grid-template-rows: 0fr; visibility: hidden; }`,
  `.og-upload-queue-body > .og-upload-queue-body-inner { min-height: 0; overflow: hidden; }`,
  `.og-upload-row { transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit); animation: og-upload-row-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }`,
  `.og-upload-row[data-state="closed"] { opacity: 0; transform: translateY(0.5rem); }`,
  `@keyframes og-upload-row-in { from { opacity: 0; transform: translateY(0.5rem); } }`,
  `.og-list-item { display: grid; grid-template-rows: 1fr; transition: grid-template-rows var(--og-motion-duration-base) var(--og-motion-ease-exit), opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit); }`,
  `.og-list-item[data-state="entering"] { animation: og-list-item-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }`,
  `.og-list-item[data-state="leaving"] { grid-template-rows: 0fr; opacity: 0; transform: translateY(0.5rem); }`,
  `.og-list-item > .og-list-item-inner { min-height: 0; overflow: hidden; }`,
  `@keyframes og-list-item-in { from { opacity: 0; transform: translateY(0.5rem); } }`,
  `.og-cross-fade { display: grid; }`,
  `.og-cross-fade > * { grid-area: 1 / 1; transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-standard); }`,
  `.og-cross-fade > [data-state="leaving"] { opacity: 0; pointer-events: none; }`,
  `.og-cross-fade > [data-state="entering"] { animation: og-cross-fade-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }`,
  `@keyframes og-cross-fade-in { from { opacity: 0; } }`,
  `.og-list-row { transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit); }`,
  `.og-list-row[data-state="entering"] { animation: og-list-row-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }`,
  `.og-list-row[data-state="leaving"] { opacity: 0; }`,
  `@keyframes og-list-row-in { from { opacity: 0; } }`,
  `.og-upload-status { animation: og-upload-status-in var(--og-motion-duration-fast) var(--og-motion-ease-enter); }`,
  `@keyframes og-upload-status-in { from { opacity: 0; } }`,
  `.og-toast { transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit); }`,
  `.og-toast[data-state="open"] { animation: og-toast-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }`,
  `.og-toast[data-state="closed"] { opacity: 0; transform: translateY(var(--og-toast-slide)); }`,
  `@keyframes og-toast-in { from { opacity: 0; transform: translateY(var(--og-toast-slide)); } }`,
  `.og-dialog-glossy { color-scheme: light; }`,
  `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .og-dialog-glossy { color-scheme: dark; } }`,
  `:root[data-theme="dark"] .og-dialog-glossy { color-scheme: dark; }`,
  `.og-dialog-glossy[open]::backdrop { background: color-mix(in srgb, var(--og-color-fg) 15%, transparent); backdrop-filter: blur(4px); }`,
  `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .og-dialog-glossy[open]::backdrop { background: color-mix(in srgb, var(--og-color-bg) 65%, transparent); backdrop-filter: blur(12px); } }`,
  `:root[data-theme="dark"] .og-dialog-glossy[open]::backdrop { background: color-mix(in srgb, var(--og-color-bg) 65%, transparent); backdrop-filter: blur(12px); }`,
  `@supports (transition-behavior: allow-discrete) {
  dialog { opacity: 0; transform: scale(0.96); transition: opacity var(--og-motion-duration-slow) var(--og-motion-ease-exit), transform var(--og-motion-duration-slow) var(--og-motion-ease-exit), overlay var(--og-motion-duration-slow) allow-discrete, display var(--og-motion-duration-slow) allow-discrete; }
  dialog[open] { opacity: 1; transform: scale(1); transition-timing-function: var(--og-motion-ease-enter); }
  @starting-style { dialog[open] { opacity: 0; transform: scale(0.96); } }
  dialog::backdrop { background: transparent; backdrop-filter: blur(0px); transition: background-color var(--og-motion-duration-slow) var(--og-motion-ease-exit), backdrop-filter var(--og-motion-duration-slow) var(--og-motion-ease-exit); }
  dialog[open]::backdrop { background: color-mix(in srgb, var(--og-color-fg) 15%, transparent); animation: og-dialog-backdrop-in var(--og-motion-duration-slow) var(--og-motion-ease-enter); }
  @keyframes og-dialog-backdrop-in { from { background-color: transparent; backdrop-filter: blur(0px); } }
}`,
  `@supports (transition-behavior: allow-discrete) {
  .og-menu-panel { opacity: 0; transform: scale(0.96); transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit), overlay var(--og-motion-duration-base) allow-discrete, display var(--og-motion-duration-base) allow-discrete; }
  .og-menu-panel:popover-open { opacity: 1; transform: scale(1); transition-timing-function: var(--og-motion-ease-enter); }
  @starting-style { .og-menu-panel:popover-open { opacity: 0; transform: scale(0.96); } }
  .og-menu-panel[data-placement="below"] { transform-origin: top right; }
  .og-menu-panel[data-placement="above"] { transform-origin: bottom right; }
}`,
  `@supports (view-transition-name: none) {
  ::view-transition-group(root), ::view-transition-old(root), ::view-transition-new(root), ::view-transition-group(og-main), ::view-transition-old(og-main), ::view-transition-new(og-main) { animation: none; }
  html[data-route-motion="fade"]::view-transition-old(og-main) { animation: og-route-fade-out var(--og-motion-duration-base) var(--og-motion-ease-standard) both; }
  html[data-route-motion="fade"]::view-transition-new(og-main) { animation: og-route-fade-in var(--og-motion-duration-base) var(--og-motion-ease-standard) both; }
  html[data-route-motion="slide-forward"]::view-transition-old(og-main) { animation: og-route-slide-out-to-left var(--og-motion-duration-slow) var(--og-motion-ease-exit) both; }
  html[data-route-motion="slide-forward"]::view-transition-new(og-main) { animation: og-route-slide-in-from-right var(--og-motion-duration-slow) var(--og-motion-ease-enter) both; }
  html[data-route-motion="slide-back"]::view-transition-old(og-main) { animation: og-route-slide-out-to-right var(--og-motion-duration-slow) var(--og-motion-ease-exit) both; }
  html[data-route-motion="slide-back"]::view-transition-new(og-main) { animation: og-route-slide-in-from-left var(--og-motion-duration-slow) var(--og-motion-ease-enter) both; }
  @keyframes og-route-fade-in { from { opacity: 0; } }
  @keyframes og-route-fade-out { to { opacity: 0; } }
  @keyframes og-route-slide-in-from-right { from { opacity: 0; transform: translateX(2rem); } }
  @keyframes og-route-slide-in-from-left { from { opacity: 0; transform: translateX(-2rem); } }
  @keyframes og-route-slide-out-to-left { to { opacity: 0; transform: translateX(-2rem); } }
  @keyframes og-route-slide-out-to-right { to { opacity: 0; transform: translateX(2rem); } }
  html[data-route-motion="view-fade"]::view-transition-old(og-view) { animation: og-route-fade-out var(--og-motion-duration-base) var(--og-motion-ease-standard) both; }
  html[data-route-motion="view-fade"]::view-transition-new(og-view) { animation: og-route-fade-in var(--og-motion-duration-base) var(--og-motion-ease-standard) both; }
  ::view-transition-group(og-view) { animation: none; }
}`,
  `h1[tabindex="-1"]:focus:not(:focus-visible), main[tabindex="-1"]:focus:not(:focus-visible) { outline: none; }`,
  `.og-segmented-thumb { position: absolute; top: var(--og-space-1); bottom: var(--og-space-1); left: var(--og-space-1); width: calc((100% - 2 * var(--og-space-1) - (var(--og-segment-count) - 1) * var(--og-space-1)) / var(--og-segment-count)); border-radius: var(--og-radius-full); background: var(--og-color-accent); pointer-events: none; transform: translateX(calc(var(--og-segment-index) * (100% + var(--og-space-1)))); transition: transform var(--og-motion-duration-base) var(--og-motion-ease-standard); }`,
  `.og-button { position: relative; isolation: isolate; transition: transform var(--og-motion-duration-instant) var(--og-motion-ease-standard); }`,
  `.og-button::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: color-mix(in srgb, var(--og-color-fg) 8%, transparent); opacity: 0; pointer-events: none; transition: opacity var(--og-motion-duration-instant) var(--og-motion-ease-standard); }`,
  `.og-button:not(:disabled):not([aria-disabled="true"]):hover::before { opacity: 1; }`,
  `.og-button:not(:disabled):not([aria-disabled="true"]):active { transform: scale(0.98); }`,
  `.og-button-content { display: grid; place-items: center; }`,
  `.og-button-label { grid-area: 1 / 1; display: inline-flex; align-items: center; gap: var(--og-space-1); transition: opacity var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-button[data-state="loading"] .og-button-label, .og-button[data-state="saved"] .og-button-label { opacity: 0; }`,
  `.og-button-spinner { grid-area: 1 / 1; width: 1em; height: 1em; box-sizing: border-box; border-radius: var(--og-radius-full); border: 2px solid currentColor; border-right-color: transparent; animation: og-button-spin calc(var(--og-motion-duration-slow) * 3) linear infinite; }`,
  `@keyframes og-button-spin { to { transform: rotate(360deg); } }`,
  `.og-button-saved-mark { grid-area: 1 / 1; display: inline-flex; animation: og-button-saved-in var(--og-motion-duration-fast) var(--og-motion-ease-enter); }`,
  `@keyframes og-button-saved-in { from { opacity: 0; transform: scale(0.6); } }`,
  `.og-checkbox { appearance: none; position: relative; flex-shrink: 0; width: 1.5rem; height: 1.5rem; margin: 0; border: 1px solid var(--og-color-outline); border-radius: var(--og-radius-sm); background: var(--og-color-surface); transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard), border-color var(--og-motion-duration-fast) var(--og-motion-ease-standard), transform var(--og-motion-duration-instant) var(--og-motion-ease-standard); }`,
  `.og-checkbox::after { content: ""; position: absolute; top: 0.15rem; left: 0.42rem; width: 0.35rem; height: 0.7rem; border: solid var(--og-color-accent-fg); border-width: 0 2px 2px 0; transform: rotate(45deg) scale(0); opacity: 0; transition: transform var(--og-motion-duration-fast) var(--og-motion-ease-enter), opacity var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-checkbox:checked { background: var(--og-color-accent); border-color: var(--og-color-accent); }`,
  `.og-checkbox:checked::after { opacity: 1; transform: rotate(45deg) scale(1); }`,
  `.og-checkbox:not(:disabled):hover { border-color: var(--og-color-fg); }`,
  `.og-checkbox:not(:disabled):active { transform: scale(0.92); }`,
  `.og-radio { appearance: none; position: relative; flex-shrink: 0; width: 1.25rem; height: 1.25rem; margin: 0; border: 1px solid var(--og-color-outline); border-radius: var(--og-radius-full); background: var(--og-color-surface); transition: border-color var(--og-motion-duration-fast) var(--og-motion-ease-standard), transform var(--og-motion-duration-instant) var(--og-motion-ease-standard); }`,
  `.og-radio::after { content: ""; position: absolute; top: 50%; left: 50%; width: 0.6rem; height: 0.6rem; border-radius: var(--og-radius-full); background: var(--og-color-accent); transform: translate(-50%, -50%) scale(0); transition: transform var(--og-motion-duration-fast) var(--og-motion-ease-enter); }`,
  `.og-radio:checked { border-color: var(--og-color-accent); }`,
  `.og-radio:checked::after { transform: translate(-50%, -50%) scale(1); }`,
  `.og-radio:not(:disabled):hover { border-color: var(--og-color-fg); }`,
  `.og-radio:not(:disabled):active { transform: scale(0.92); }`,
  `.og-select-field { transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard), box-shadow var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-select-field:focus-within { box-shadow: var(--og-elevation-focus); }`,
  `.og-divided-row + .og-divided-row { border-top: 1px solid var(--og-color-surface-2); }`,
  `html:has(.og-phone-action-bar) { scroll-padding-bottom: 9rem; }`,
  `.og-switch-row { min-height: 2.75rem; }`,
  `.og-meta-list > * + *::before { content: "\\00b7"; margin-inline-end: var(--og-space-2); }`,
  `.og-checkbox-label { background: var(--og-color-surface-low); transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-select-chevron { display: inline-flex; transition: transform var(--og-motion-duration-base) var(--og-motion-ease-standard); }`,
  `.og-select-field-frame:focus-within .og-select-chevron { transform: rotate(180deg); }`,
  `.og-multi-select-chevron { display: inline-flex; transition: transform var(--og-motion-duration-base) var(--og-motion-ease-standard); }`,
  `[aria-expanded="true"] .og-multi-select-chevron { transform: rotate(180deg); }`,
  `.og-multi-select-option:hover { background: color-mix(in srgb, var(--og-color-fg) 6%, transparent); }`,
  `.og-multi-select-option:has(input:checked) { background: var(--og-color-accent-soft); }`,
  `.og-text-field-shell .og-input, .og-textarea { transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard), box-shadow var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `@keyframes og-shake { 20%, 60% { transform: translateX(-0.25rem); } 40%, 80% { transform: translateX(0.25rem); } }`,
  `.og-text-field-shake { animation: og-shake var(--og-motion-duration-base) var(--og-motion-ease-enter) 1; }`,
  `.og-tag { transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard), color var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-chip, .og-segmented-option { position: relative; isolation: isolate; transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard), color var(--og-motion-duration-fast) var(--og-motion-ease-standard), transform var(--og-motion-duration-instant) var(--og-motion-ease-standard); }`,
  `.og-chip::before, .og-segmented-option::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: color-mix(in srgb, var(--og-color-fg) 8%, transparent); opacity: 0; pointer-events: none; transition: opacity var(--og-motion-duration-instant) var(--og-motion-ease-standard); }`,
  `.og-chip:not(:disabled):hover::before, .og-segmented-option:not(:disabled):hover::before { opacity: 1; }`,
  `.og-chip:not(:disabled):active, .og-segmented-option:not(:disabled):active { transform: scale(0.98); }`,
  `.og-reveal-add { opacity: 0; transition: opacity var(--og-motion-duration-fast) var(--og-motion-ease-standard); }`,
  `.og-reveal-host:hover .og-reveal-add, .og-reveal-add:focus-within { opacity: 1; }`,
  `@media (hover: none) { .og-reveal-add { opacity: 1; } }`,
  `.og-dialog-sheet-handle { display: none; }`,
  `@media (max-width: 639px) {
  .og-text-field-shell { position: relative; display: flex; align-items: center; gap: var(--og-space-7); padding: var(--og-space-8) var(--og-space-3); border-radius: var(--og-radius-lg); background: var(--og-color-surface-2); box-shadow: var(--og-elevation-1), inset 0 0 0 1px var(--og-color-outline); }
  .og-text-field-shell:focus-within { background: var(--og-color-surface); box-shadow: var(--og-elevation-focus); }
  .og-text-field-invalid { box-shadow: var(--og-elevation-1), 0 0 0 1px var(--og-color-danger); }
  .og-text-field-shell .og-input { flex: 1; padding: 0; background: transparent; font-size: var(--og-font-size-body-lg); line-height: var(--og-line-height-body-lg); letter-spacing: var(--og-letter-spacing-body-lg); box-shadow: none; }
  .og-text-field-shell .og-input:focus { background: transparent; box-shadow: none; }
  .og-text-field-shell.og-text-field-has-leading .og-input, .og-text-field-shell.og-text-field-has-trailing .og-input { padding: 0; }
  .og-text-field-leading, .og-text-field-trailing { position: static; transform: none; }
  .og-text-field-invalid .og-input { box-shadow: none; }
  .og-select-field { min-height: 3rem; border-radius: var(--og-radius-lg); background: var(--og-color-surface-2); font-size: var(--og-font-size-body-lg); line-height: var(--og-line-height-body-lg); letter-spacing: var(--og-letter-spacing-body-lg); }
  dialog.og-dialog-sheet { position: fixed; top: auto; right: 0; bottom: 0; left: 0; width: 100%; max-width: none; max-height: 90dvh; height: auto; margin: 0; padding: 0 0 env(safe-area-inset-bottom, 0px); border: none; border-top: 1px solid var(--og-color-line); border-radius: var(--og-radius-lg) var(--og-radius-lg) 0 0; background: var(--og-color-surface); box-shadow: var(--og-elevation-2); overflow: hidden; opacity: 1; transform: translateY(100%); }
  dialog.og-dialog-sheet[open] { transform: translateY(0); }
  dialog.og-dialog-sheet.og-dialog-sheet-column[open] { display: flex; flex-direction: column; }
  .og-dialog-sheet-column > .og-dialog-sheet-handle { flex: none; }
  .og-dialog-sheet-column > :not(.og-dialog-sheet-handle) { min-height: 0; }
  dialog.og-dialog-sheet.og-dialog-sheet-full { height: calc(100dvh - 2.5rem); max-height: none; }
  .og-dialog-sheet .og-dialog-sheet-handle { display: flex; align-items: center; justify-content: center; min-height: 2.75rem; padding: var(--og-space-2) 0; cursor: grab; touch-action: none; }
  .og-dialog-sheet-handle-pill { width: 2.5rem; height: 0.25rem; border-radius: var(--og-radius-full); background: color-mix(in srgb, var(--og-color-muted) 45%, transparent); }
  @supports (transition-behavior: allow-discrete) {
  dialog.og-dialog-sheet { transition: transform var(--og-motion-duration-slow) var(--og-motion-ease-exit), overlay var(--og-motion-duration-slow) allow-discrete, display var(--og-motion-duration-slow) allow-discrete; }
  dialog.og-dialog-sheet[open] { transition-timing-function: var(--og-motion-ease-enter); }
  @starting-style { dialog.og-dialog-sheet[open] { transform: translateY(100%); } }
  }
}`,
].join("\n");
