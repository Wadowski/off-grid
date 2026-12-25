// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { avatarSolidStyle, avatarStyle } from "./styles.js";
import type { AvatarProps } from "./types.js";

export const Avatar = ({
  initials,
  size = "2.5rem",
  label,
  outlined = false,
  tone = "soft",
}: AvatarProps) => (
  <span
    role={label === undefined ? undefined : "img"}
    aria-label={label}
    aria-hidden={label === undefined ? true : undefined}
    style={{ ...avatarStyle(size, outlined), ...(tone === "solid" ? avatarSolidStyle : {}) }}
  >
    {initials}
  </span>
);
