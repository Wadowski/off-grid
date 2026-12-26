// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { declarations } from "./declarations.js";
import { tokens } from "./tokens.js";

export const sharedDeclarations = [
  declarations("space", tokens.space),
  declarations("font-family", tokens.font.family),
  declarations("font-size", tokens.font.size),
  declarations("line-height", tokens.font.lineHeight),
  declarations("letter-spacing", tokens.font.letterSpacing),
  declarations("font-weight", tokens.font.weight),
  declarations("radius", tokens.radius),
  declarations("elevation", tokens.elevation),
  declarations("focus-ring", tokens.focusRing),
  declarations("selected-row", tokens.selectedRow),
  declarations("motion-duration", tokens.motion.duration),
  declarations("motion-ease", tokens.motion.ease),
  declarations("motion-loop", tokens.motion.loop),
].join(" ");
