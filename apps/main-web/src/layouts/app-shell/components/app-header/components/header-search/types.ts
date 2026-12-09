// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type HeaderSearchProps = {
  readonly onOpen: () => void;
  readonly onPreload: () => void;
};

export type NavigatorWithUserAgentData = Navigator & {
  readonly userAgentData?: { readonly platform?: string };
};
