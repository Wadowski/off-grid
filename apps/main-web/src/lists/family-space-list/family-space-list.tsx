// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { Button, Text } from "@offgrid/ui";
import { useState } from "react";
import { useMatch, useNavigate, useOutletContext } from "react-router-dom";
import { ApiError } from "@offgrid/api-client";
import { leaveFamily } from "../../families/leave-family.js";
import {
  setSessionActiveFamilyId,
  switchActiveFamily,
} from "../../families/switch-active-family.js";
import { useSession } from "../../session/use-session.js";
import type { FamiliesContext } from "../../types.js";
import { FamilySpaceListSkeleton } from "./components/family-space-list-skeleton/family-space-list-skeleton.js";
import { FamilySpaceRow } from "./components/family-space-row/family-space-row.js";
import type { SpaceErrorTextId } from "./types.js";
import { familySpaceErrorStyle, familySpaceGridStyle, familySpacesHeaderStyle } from "./styles.js";

export const FamilySpaceList = () => {
  const { families, listStatus, refreshFamilies } = useOutletContext<FamiliesContext>();
  const session = useSession();
  const navigate = useNavigate();
  const selectedFamilyId = useMatch("/settings/families/:familyId")?.params.familyId;
  const [errorTextId, setErrorTextId] = useState<SpaceErrorTextId | undefined>(undefined);

  if (session.status !== "signedIn") {
    return null;
  }
  const { activeFamilyId, user } = session;

  const switchSpace = async (familyId: string) => {
    setErrorTextId(undefined);
    try {
      await switchActiveFamily(familyId);
    } catch {
      setErrorTextId("families.switchFailed");
    }
  };

  const leaveSpace = async (familyId: string) => {
    setErrorTextId(undefined);
    const remaining = families.filter((family) => family.id !== familyId);
    try {
      await leaveFamily(familyId, user.id);
    } catch (error) {
      setErrorTextId(
        error instanceof ApiError && error.code === "LAST_ADMIN"
          ? "families.leaveLastAdmin"
          : "families.leaveFailed",
      );
      return;
    }
    if (activeFamilyId === familyId) {
      setSessionActiveFamilyId(remaining[0]?.id ?? null);
    }
    await refreshFamilies();
  };

  return (
    <>
      <div style={familySpacesHeaderStyle}>
        <Text variant="body" textId="families.managerDescription" />
        <Button variant="secondary" size="small" onClick={() => navigate("/families/new")}>
          <Text variant="action" textId="families.addSpace" />
        </Button>
      </div>
      <AsyncResourceView
        resource={toAsyncResource(listStatus, families)}
        skeleton={<FamilySpaceListSkeleton />}
        errorTextId="families.listFailed"
        onRetry={refreshFamilies}
      >
        {(spaces) => (
          <ul data-testid="family-space-list" style={familySpaceGridStyle}>
            {spaces.map((space) => (
              <FamilySpaceRow
                key={space.id}
                space={space}
                isActive={space.id === activeFamilyId}
                isSelected={space.id === selectedFamilyId}
                onSelect={() => navigate(`/settings/families/${space.id}`)}
                onSwitch={() => void switchSpace(space.id)}
                onLeave={() => void leaveSpace(space.id)}
              />
            ))}
          </ul>
        )}
      </AsyncResourceView>
      {errorTextId !== undefined && (
        <div role="alert" style={familySpaceErrorStyle}>
          <Text variant="error" textId={errorTextId} />
        </div>
      )}
    </>
  );
};
