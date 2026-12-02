// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AdminUser } from "@offgrid/contracts";
import { useCallback, useEffect, useState } from "react";
import { webAdminClient } from "../../api/web-api-client.js";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import { SettingsSubpage } from "../../layouts/settings-subpage/settings-subpage.js";
import { useSession } from "../../session/use-session.js";
import { SettingsSection } from "../settings-page/components/settings-section/settings-section.js";
import { AdminPeopleSection } from "./components/admin-people-section/admin-people-section.js";
import { AdminRegistrationSection } from "./components/admin-registration-section/admin-registration-section.js";
import { AdminUpdateSection } from "./components/admin-update-section/admin-update-section.js";
import { AdminPageSkeleton } from "./components/admin-page-skeleton/admin-page-skeleton.js";
import { ADMIN_MAIL_SECTION } from "./constants.js";

export const AdminPage = () => {
  const session = useSession();
  if (session.status !== "signedIn") {
    return null;
  }
  return <AdminContent />;
};

const AdminContent = () => {
  const [users, setUsers] = useState<readonly AdminUser[]>([]);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [status, setStatus] = useState<AsyncStatus>("loading");

  const loadUsers = async () => {
    try {
      setUsers((await webAdminClient.users()).users);
    } catch {
      setStatus("failed");
    }
  };

  const loadAdminPage = useCallback(async () => {
    try {
      const [userList, settings] = await Promise.all([
        webAdminClient.users(),
        webAdminClient.instanceSettings(),
      ]);
      setUsers(userList.users);
      setRegistrationOpen(settings.registrationOpen);
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, []);

  useEffect(() => {
    void loadAdminPage();
  }, [loadAdminPage]);

  const retryAdminPage = () => {
    setStatus("loading");
    void loadAdminPage();
  };

  return (
    <SettingsSubpage titleTextId="admin.heading">
      <AsyncResourceView
        resource={toAsyncResource(status, { users, registrationOpen })}
        skeleton={<AdminPageSkeleton />}
        errorTextId="admin.loadFailed"
        onRetry={retryAdminPage}
      >
        {() => (
          <>
            <AdminRegistrationSection
              registrationOpen={registrationOpen}
              onChange={setRegistrationOpen}
            />
            <AdminPeopleSection users={users} onChanged={loadUsers} />
            <SettingsSection section={ADMIN_MAIL_SECTION} />
            <AdminUpdateSection />
          </>
        )}
      </AsyncResourceView>
    </SettingsSubpage>
  );
};
