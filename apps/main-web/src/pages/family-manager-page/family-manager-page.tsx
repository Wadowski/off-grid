// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { Button, Text } from "@offgrid/ui";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { FamilyInviteDialog } from "../../families/family-invite-dialog/family-invite-dialog.js";
import { changeFamilyMemberRole } from "../../families/change-family-member-role.js";
import { listFamilyMembers } from "../../families/list-family-members.js";
import { removeFamilyMember } from "../../families/remove-family-member.js";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { combineAsyncStatuses } from "../../async-resource/combine-async-statuses.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { FamilyMemberListSkeleton } from "../../lists/family-member-list/components/family-member-list-skeleton/family-member-list-skeleton.js";
import { FamilyMemberList } from "../../lists/family-member-list/family-member-list.js";
import { useSession } from "../../session/use-session.js";
import type { CurrentUserRole, FamilyMember, FamiliesContext } from "../../types.js";
import { FamilyManagerActionsSkeleton } from "./components/family-manager-actions-skeleton/family-manager-actions-skeleton.js";
import type { FamilyManagerErrorTextId } from "./types.js";
import {
  familyManagerActionsStyle,
  familyManagerHeaderStyle,
  familyManagerPageStyle,
} from "./styles.js";
import type { AsyncStatus } from "../../async-resource/types.js";

export const FamilyManagerPage = () => {
  const { familyId = "" } = useParams();
  const navigate = useNavigate();
  const { families, listStatus, refreshFamilies } = useOutletContext<FamiliesContext>();
  const session = useSession();
  const [members, setMembers] = useState<readonly FamilyMember[]>([]);
  const [membersStatus, setMembersStatus] = useState<AsyncStatus>("loading");
  const [errorTextId, setErrorTextId] = useState<FamilyManagerErrorTextId | undefined>(undefined);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const isManaging = searchParams.get("manage") === "true";
  const toggleManaging = () =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (isManaging) {
          next.delete("manage");
        } else {
          next.set("manage", "true");
        }
        return next;
      },
      { replace: true },
    );

  const loadMembers = useCallback(async () => {
    try {
      setMembers(await listFamilyMembers(familyId));
      setMembersStatus("ready");
    } catch {
      setMembersStatus("failed");
    }
  }, [familyId]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const retryMembers = () => {
    setMembersStatus("loading");
    void Promise.all([loadMembers(), refreshFamilies()]);
  };

  if (session.status !== "signedIn") {
    return null;
  }
  const space = families.find((family) => family.id === familyId);
  if (listStatus === "ready" && space === undefined) {
    return (
      <div style={familyManagerPageStyle}>
        <Text variant="status" textId="familyManager.notFound" />
      </div>
    );
  }
  const canManage = space?.role === "admin";
  const selfUserId = session.user.id;
  const membersResource = toAsyncResource(combineAsyncStatuses(membersStatus, listStatus), members);

  const errorFor = (error: unknown, fallback: FamilyManagerErrorTextId) =>
    error instanceof ApiError && error.code === "LAST_ADMIN" ? "familyManager.lastAdmin" : fallback;

  const changeRole = async (userId: string, role: CurrentUserRole) => {
    setErrorTextId(undefined);
    try {
      await changeFamilyMemberRole(familyId, userId, role);
    } catch (error) {
      setErrorTextId(errorFor(error, "familyManager.changeRoleFailed"));
      return;
    }
    await Promise.all([loadMembers(), refreshFamilies()]);
  };

  const removeMember = async (userId: string) => {
    setErrorTextId(undefined);
    try {
      await removeFamilyMember(familyId, userId);
    } catch (error) {
      setErrorTextId(errorFor(error, "familyManager.removeFailed"));
      return;
    }
    if (userId === selfUserId) {
      await refreshFamilies();
      navigate("/settings/families");
      return;
    }
    await loadMembers();
  };

  return (
    <section style={familyManagerPageStyle}>
      <div style={familyManagerHeaderStyle}>
        <Text variant="subheading" textId="familyManager.heading" />
        {listStatus === "loading" && <FamilyManagerActionsSkeleton />}
        {listStatus !== "loading" && canManage && (
          <div style={familyManagerActionsStyle}>
            <Button
              variant="secondary"
              size="small"
              aria-pressed={isManaging}
              onClick={toggleManaging}
            >
              <Text
                variant="action"
                textId={isManaging ? "familyManager.doneManaging" : "familyManager.manage"}
              />
            </Button>
            <Button variant="primary" size="small" onClick={() => setInviteOpen(true)}>
              <Text variant="action" textId="familyManager.invite" />
            </Button>
          </div>
        )}
      </div>
      <Text variant="body" textId="familyManager.description" />
      <AsyncResourceView
        resource={membersResource}
        skeleton={<FamilyMemberListSkeleton />}
        errorTextId="familyManager.loadFailed"
        onRetry={retryMembers}
      >
        {(loadedMembers) => (
          <FamilyMemberList
            members={loadedMembers}
            selfUserId={selfUserId}
            canManage={canManage && isManaging}
            onChangeRole={(userId, role) => void changeRole(userId, role)}
            onRemove={(userId) => void removeMember(userId)}
          />
        )}
      </AsyncResourceView>
      {errorTextId !== undefined && (
        <div role="alert">
          <Text variant="error" textId={errorTextId} />
        </div>
      )}
      {inviteOpen && (
        <FamilyInviteDialog familyId={familyId} onClose={() => setInviteOpen(false)} />
      )}
    </section>
  );
};
