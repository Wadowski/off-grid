// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup, Text } from "@offgrid/ui";
import { actionRowStyle } from "../../../../forms/shared/styles.js";
import {
  adminFieldsStyle,
  adminOptionGridStyle,
  adminRowStyle,
} from "../../../admin-page/styles.js";
import {
  sectionCardStyle,
  sectionHeaderStyle,
  sectionStyle,
} from "../../../settings-page/components/settings-section/styles.js";
import { MAIL_PROVIDER_OPTIONS } from "../../constants.js";

export const AdminEmailSkeleton = () => (
  <SkeletonGroup testId="admin-email-skeleton">
    <div style={sectionStyle}>
      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <Text variant="caption" textId="admin.emailProviderLabel" />
        </div>
        <div style={sectionCardStyle}>
          <div style={adminOptionGridStyle}>
            {MAIL_PROVIDER_OPTIONS.map((option) => (
              <Skeleton key={option.value} variant="block" height="2.75rem" />
            ))}
          </div>
        </div>
      </section>
      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <Text variant="caption" textId="admin.emailAccountSection" />
        </div>
        <div style={sectionCardStyle}>
          <div style={adminFieldsStyle}>
            <Text variant="label" textId="admin.emailAddressLabel" />
            <Skeleton variant="block" height="2.75rem" />
            <Text variant="label" textId="admin.appPasswordLabel" />
            <Skeleton variant="block" height="2.75rem" />
          </div>
        </div>
      </section>
      <section style={sectionStyle}>
        <div style={sectionCardStyle}>
          <div style={adminRowStyle(true)}>
            <div style={actionRowStyle}>
              <Skeleton variant="block" width="7rem" height="2.5rem" />
              <Skeleton variant="block" width="6rem" height="2.5rem" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </SkeletonGroup>
);
