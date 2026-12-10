// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EventEmitter } from "node:events";
import type { ServerResponse } from "node:http";
import { describe, expect, it, vi } from "vitest";
import { createStreamSubscriber } from "./create-stream-subscriber.js";

const fakeResponse = () => {
  const emitter = new EventEmitter() as EventEmitter & {
    destroyed: boolean;
    writableEnded: boolean;
    write: ReturnType<typeof vi.fn>;
  };
  emitter.destroyed = false;
  emitter.writableEnded = false;
  emitter.write = vi.fn(() => true);
  return { response: emitter as unknown as ServerResponse, raw: emitter };
};

describe("createStreamSubscriber signals", () => {
  it("writes a signal as a signal frame with no id line", async () => {
    const { response, raw } = fakeResponse();
    const subscriber = createStreamSubscriber(response, vi.fn());

    await subscriber.sendSignal?.({ kind: "shared-notes-changed" });

    expect(raw.write).toHaveBeenCalledWith(
      'event: signal\ndata: {"kind":"shared-notes-changed"}\n\n',
    );
  });
});
