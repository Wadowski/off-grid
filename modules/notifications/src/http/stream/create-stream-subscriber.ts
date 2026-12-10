// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ServerResponse } from "node:http";
import type { ListedNotification, NoticeSubscriber } from "../../types.js";
import { formatNoticeFrame } from "./format-notice-frame.js";
import { formatSignalFrame } from "./format-signal-frame.js";
import { writeStreamFrame } from "./write-stream-frame.js";

export const createStreamSubscriber = (
  response: ServerResponse,
  endStream: () => void,
): NoticeSubscriber => ({
  send: (notice: ListedNotification): Promise<void> =>
    writeStreamFrame(response, formatNoticeFrame(notice)),
  sendSignal: (signal) => writeStreamFrame(response, formatSignalFrame(signal)),
  close: endStream,
});
