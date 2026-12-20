// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toRoutePath = (template: string, id: string): string =>
  template.replace(/:id\b/, encodeURIComponent(id));
