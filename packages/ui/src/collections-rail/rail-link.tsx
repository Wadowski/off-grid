// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../css-var.js";
import { CountPill } from "../count-pill/count-pill.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { railLinkLabelStyle, railLinkStyle } from "./styles.js";
import type { RailLinkProps } from "./types.js";

export const RailLink = ({ icon, selected, count, children, testId, renderLink }: RailLinkProps) =>
  renderLink({
    style: railLinkStyle(selected),
    "aria-current": selected ? "page" : undefined,
    "data-testid": testId,
    children: (
      <>
        <MaterialIcon
          name={icon}
          size="18px"
          color={selected ? cssVar("color-accent-fg") : cssVar("color-muted")}
        />
        <span style={railLinkLabelStyle}>{children}</span>
        {count === undefined ? null : <CountPill count={count} selected={selected} />}
      </>
    ),
  });
