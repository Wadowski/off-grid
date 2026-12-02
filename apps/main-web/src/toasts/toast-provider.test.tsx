// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { ToastProvider } from "./toast-provider.js";
import { useToast } from "./use-toast.js";

const wrapper = ({ children }: { readonly children: ReactNode }) => (
  <ToastProvider placement="bottom-start">{children}</ToastProvider>
);

describe("useToast", () => {
  it("throws outside ToastProvider", () => {
    expect(() => renderHook(() => useToast())).toThrow(
      "useToast must be used inside ToastProvider",
    );
  });

  it("shows a toast whose id is returned and dismisses it by that id", () => {
    const { result } = renderHook(() => useToast(), { wrapper });
    let id = "";

    act(() => {
      id = result.current.showToast({
        tone: "success",
        textId: "files.upload.toastDone",
        values: { name: "Holiday.txt" },
      });
    });

    expect(id).not.toBe("");
    expect(screen.getByTestId("toast")).toHaveTextContent('"Holiday.txt" was uploaded.');

    act(() => result.current.dismissToast(id));

    expect(screen.queryByTestId("toast")).not.toBeInTheDocument();
  });
});
