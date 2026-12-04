// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useNavigate, useOutletContext } from "react-router-dom";
import { CreateFamilySpaceForm } from "../../forms/create-family-space-form/create-family-space-form.js";
import type { FamiliesContext, FamilyAppearance } from "../../types.js";
import { AccountIntro } from "../create-account-page/components/account-intro/account-intro.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { centeredFamiliesPageStyle } from "../families-page/styles.js";

export const CreateFamilySpacePage = () => {
  const { createStatus, submitFamily } = useOutletContext<FamiliesContext>();
  const navigate = useNavigate();

  const createSpace = async (name: string, appearance: FamilyAppearance) => {
    const created = await submitFamily(name, appearance);
    if (created) {
      navigate("/settings/families");
    }
    return created;
  };

  return (
    <PageColumn>
      <div style={centeredFamiliesPageStyle}>
        <AccountIntro
          icon="diversity_3"
          pillTextId="firstFamily.pill"
          headingTextId="firstFamily.heading"
          bodyTextId="firstFamily.body"
        />
        <CreateFamilySpaceForm status={createStatus} onSubmit={createSpace} />
      </div>
    </PageColumn>
  );
};
