// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isValidElement } from "react";
import type { TaskInputProps } from "./types.js";

export const isTaskInput = (node: unknown): node is { props: TaskInputProps } =>
  isValidElement<TaskInputProps>(node) && node.props.type === "checkbox";
