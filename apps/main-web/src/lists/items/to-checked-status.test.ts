// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCheckedStatus } from "./to-checked-status.js";

describe("toCheckedStatus", () => {
  it("maps checked and unchecked to the done and open statuses of each list type", () => {
    expect(toCheckedStatus("shopping", true)).toBe("bought");
    expect(toCheckedStatus("shopping", false)).toBe("to_buy");
    expect(toCheckedStatus("general", true)).toBe("done");
    expect(toCheckedStatus("general", false)).toBe("open");
  });
});
