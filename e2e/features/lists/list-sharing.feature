# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 5 (a share has level view or edit, one active
# user at a time; view reads, edit also changes items; neither level can trash,
# archive, share or change the list type) and section 1 (a family list is
# visible to and writable by every member; a list that is not visible is not
# found). Sharing uses the insert check and the display-name picker of ADR 0068,
# which amends ADR 0066 section 5; shares publish no events. The scenarios stay
# @wip until the web app and items exist (OG-278, OG-269).

@module:lists
Feature: Sharing lists

  A family list belongs to the family, and every member can read and change
  it. A personal list can be shared with one other person for viewing or for
  editing.

  @wip
  Scenario: Every family member sees and edits a family list
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    When Ben adds the item "Eggs" to the list "Groceries"
    Then Anna sees the item "Eggs" on the list "Groceries"

  @wip
  Scenario: A person I share a list with for editing can change its items
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    And Anna has shared the list "Groceries" with Ben for editing
    When Ben marks the item "Milk" as bought
    Then the item "Milk" is bought for Anna

  @wip
  Scenario: A person I share a list with for viewing cannot change its items
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    And Anna has shared the list "Groceries" with Ben for viewing
    When Ben tries to mark the item "Milk" as bought
    Then Ben is told he cannot change this list
    And the item "Milk" is to buy for Anna

  @wip
  Scenario: I share a personal list with a person for viewing
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    When Anna shares the list "Groceries" with Ben for viewing
    Then Anna sees Ben with access to the list "Groceries" as view only

  @wip
  Scenario: I change a share from viewing to editing
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Anna has shared the list "Groceries" with Ben for viewing
    When Anna changes Ben's access to the list "Groceries" to editing
    Then Anna sees Ben with access to the list "Groceries" as editing

  @wip
  Scenario: I stop sharing a list with a person
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Anna has shared the list "Groceries" with Ben for editing
    When Anna stops sharing the list "Groceries" with Ben
    Then Anna no longer sees Ben with access to the list "Groceries"

  @wip @a11y
  Scenario: The list share dialog is usable with a keyboard
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    When Anna opens the share dialog for the list "Groceries" and uses only the keyboard
    Then Anna can add Ben for viewing from the dialog

  @wip
  Scenario: A list shared with me appears without a manual reload
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Ben has opened his shared lists
    When Anna shares the list "Groceries" with Ben for viewing
    And Ben returns to his shared lists
    Then Ben sees the list "Groceries" under Anna

  @wip
  Scenario: A list shared with me is grouped by the person who shared it
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Cara belongs to a family of her own
    And Anna has a personal shopping list "Groceries"
    And Cara has a personal general list "Garden plan"
    And Anna has shared the list "Groceries" with Ben for viewing
    And Cara has shared the list "Garden plan" with Ben for viewing
    When Ben opens his shared lists
    Then Ben sees the list "Groceries" under Anna
    And Ben sees the list "Garden plan" under Cara

