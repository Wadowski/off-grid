// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Button,
  CountPill,
  CrossFade,
  cssVar,
  EntityLinkList,
  EntityLinkListSkeleton,
  MaterialIcon,
  Text,
} from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { RemoveLinkConfirmation } from "../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import { LinkAction } from "../../../../link-picker/components/link-action/link-action.js";
import { toLinkTargetTypes } from "../../../../link-picker/to-link-target-types.js";
import {
  listLinksActionStyle,
  listLinksContentStyle,
  listLinksErrorStyle,
  listLinksHeadingStyle,
  listLinksSectionStyle,
} from "./styles.js";
import type { ListLinksSectionProps } from "./types.js";

export const ListLinksSection = ({ listId, links, variant, canEdit }: ListLinksSectionProps) => {
  const { t } = useTranslation();
  const { status, items, removeTarget } = links;
  const mode = canEdit ? "edit" : "view";
  const titled = variant === "full";
  return (
    <section
      data-testid="list-links-section"
      style={titled ? listLinksSectionStyle : undefined}
      aria-labelledby={titled ? "list-links-heading" : undefined}
      aria-label={titled ? undefined : t("lists.links.tab")}
    >
      {titled ? (
        <div style={listLinksHeadingStyle}>
          <MaterialIcon name="link" size="18px" color={cssVar("color-primary")} />
          <Text id="list-links-heading" variant="action" textId="lists.links.heading" />
          {status === "ready" && items.length > 0 && <CountPill count={items.length} />}
        </div>
      ) : null}
      <CrossFade
        isLoading={status === "loading"}
        skeleton={<EntityLinkListSkeleton rows={2} variant={variant} />}
      >
        <div style={listLinksContentStyle}>
          {status === "failed" && (
            <div role="alert" style={listLinksErrorStyle}>
              <Text variant="error" textId="lists.links.loadFailed" />
              <Button
                type="button"
                variant="ghost"
                onClick={links.retry}
                data-testid="list-links-retry"
              >
                <Text variant="action" textId="lists.links.retry" />
              </Button>
            </div>
          )}
          {status === "ready" && items.length === 0 && (
            <Text variant="body" textId="lists.links.empty" data-testid="list-links-empty" />
          )}
          {status === "ready" && items.length > 0 && (
            <EntityLinkList items={items} variant={variant} mode={mode} />
          )}
          {canEdit && status === "ready" && (
            <div style={titled ? listLinksActionStyle : undefined}>
              <LinkAction
                testId="list-links-add"
                subject={{ type: "list", id: listId }}
                targetTypes={toLinkTargetTypes("list")}
                familyId={links.familyId}
                linkedIdsByType={links.linkedIdsByType}
                onLinked={links.reload}
              />
            </div>
          )}
          {canEdit && removeTarget !== null && (
            <RemoveLinkConfirmation
              target={removeTarget}
              familyId={links.familyId}
              onCancel={links.cancelRemove}
              onRemoved={() => {
                links.cancelRemove();
                links.reload();
              }}
            />
          )}
        </div>
      </CrossFade>
    </section>
  );
};
