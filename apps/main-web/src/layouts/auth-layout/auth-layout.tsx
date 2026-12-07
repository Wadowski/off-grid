// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import markUrl from "../../media/offgrid-mark-64.png";
import { useIsNarrow } from "../../media/use-is-narrow.js";
import { AuthCardSkeleton } from "./components/auth-card-skeleton/auth-card-skeleton.js";
import { LanguageLabel } from "./components/language-label/language-label.js";
import { RouteChunkBoundary } from "../../route-loading/route-chunk-boundary/route-chunk-boundary.js";
import {
  authLayoutStyle,
  backdropStyle,
  blobPrimaryStyle,
  blobSecondaryStyle,
  brandMarkStyle,
  cardStyle,
  footerStyle,
  glassOverlayStyle,
  glassTintStyle,
  headerRowStyle,
  headerStyle,
  mainStyle,
} from "./styles.js";
import type { AuthLayoutProps } from "./types.js";

export const AuthLayout = ({ pending = false }: AuthLayoutProps) => {
  const narrow = useIsNarrow();
  const outletContext = useOutletContext<unknown>();
  const { pathname } = useLocation();

  return (
    <div style={authLayoutStyle}>
      {!narrow && (
        <div aria-hidden="true" style={backdropStyle}>
          <div style={blobPrimaryStyle} />
          <div style={blobSecondaryStyle} />
          <div style={glassOverlayStyle}>
            <div style={glassTintStyle} />
          </div>
        </div>
      )}
      <header style={headerStyle(narrow)}>
        <div style={headerRowStyle(narrow)}>
          <img src={markUrl} alt="" aria-hidden="true" style={brandMarkStyle} />
          <Text variant="brand" textId="appName" />
        </div>
        {narrow && <LanguageLabel />}
      </header>
      <main style={mainStyle(narrow)}>
        <section style={cardStyle(narrow)}>
          {pending ? (
            <AuthCardSkeleton />
          ) : (
            <RouteChunkBoundary key={pathname} variant="card">
              <Outlet context={outletContext} />
            </RouteChunkBoundary>
          )}
        </section>
      </main>
      <footer style={footerStyle(narrow)}>
        {!narrow && <LanguageLabel />}
        <Text variant="status" textId="authLayout.footer" />
      </footer>
    </div>
  );
};
