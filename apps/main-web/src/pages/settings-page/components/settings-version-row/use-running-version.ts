// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { webSystemClient } from "../../../../api/web-api-client.js";
import type { AsyncResource } from "../../../../async-resource/types.js";

export const useRunningVersion = () => {
  const [resource, setResource] = useState<AsyncResource<string>>({ status: "loading" });

  const loadVersion = useCallback(async () => {
    try {
      const { version } = await webSystemClient.version();
      setResource({ status: "ready", data: version });
    } catch {
      setResource({ status: "failed" });
    }
  }, []);

  useEffect(() => {
    void loadVersion();
  }, [loadVersion]);

  const retry = useCallback(() => {
    setResource({ status: "loading" });
    void loadVersion();
  }, [loadVersion]);

  return { resource, retry };
};
