// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isAllowedLinkHref } from "../../../../../../../../notes/editor/is-allowed-link-href.js";
import { safeLinkStyle, unsafeLinkStyle } from "./styles.js";
import type { SafeLinkProps } from "./types.js";

export const SafeLink = ({ href, children }: SafeLinkProps) =>
  isAllowedLinkHref(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" style={safeLinkStyle}>
      {children}
    </a>
  ) : (
    <span style={unsafeLinkStyle}>{children}</span>
  );
