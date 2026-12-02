// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { AsyncResourceView } from "../../../../async-resource/async-resource-view/async-resource-view.js";
import type { AsyncResource } from "../../../../async-resource/types.js";
import {
  sectionCardStyle,
  sectionHeaderStyle,
  sectionStyle,
} from "../../../settings-page/components/settings-section/styles.js";
import { UpdateSectionSkeleton } from "./components/update-section-skeleton/update-section-skeleton.js";
import { UpdateSectionBody } from "./components/update-section-body/update-section-body.js";
import { useUpdateStatus } from "./use-update-status.js";
import type { UpdateReadyState } from "./types.js";

export const AdminUpdateSection = () => {
  const { state, reload, markRunning, retry } = useUpdateStatus();
  const resource: AsyncResource<UpdateReadyState> =
    state.status === "ready" ? { status: "ready", data: state } : { status: state.status };

  return (
    <section style={sectionStyle}>
      <div style={sectionHeaderStyle}>
        <Text variant="caption" textId="admin.update.heading" />
      </div>
      <div style={sectionCardStyle}>
        <AsyncResourceView
          resource={resource}
          skeleton={<UpdateSectionSkeleton />}
          errorTextId="admin.update.loadFailed"
          onRetry={retry}
        >
          {(ready) => (
            <UpdateSectionBody
              update={ready.update}
              unreachable={ready.unreachable}
              reload={reload}
              markRunning={markRunning}
            />
          )}
        </AsyncResourceView>
      </div>
    </section>
  );
};
