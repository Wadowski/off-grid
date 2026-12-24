# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists @module:relations @module:calendar @module:notes @module:files @ui
Feature: Linked items on a list

  A person links a list to notes, files and calendar events from the list, sees
  the link on both ends and can remove it from either one.

  @screen:lists-desktop-links-empty @screen-desktop-only
  Scenario: A list with no links offers to link an entity
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And the list "Groceries" holds the items "Milk" and "Bread"
    When Anna opens the linked items of the list "Groceries" on a desktop
    Then the linked items of the list are empty
    And the list offers to link an entity

  @screen:lists-desktop-links-picker @screen-desktop-only
  Scenario: The picker of a list offers events, notes and files
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has a personal note "Packing tips"
    When Anna opens the linked items of the list "Groceries" on a desktop
    And Anna opens the link picker of the list
    Then the link picker of the list offers events, notes and files
    When Anna searches the notes in the link picker of the list for "Holiday"
    Then the link picker of the list finds "Holiday menu" and not "Packing tips"

  @screen:lists-desktop-links @screen-desktop-only
  Scenario: I link a note from the list
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And the list "Groceries" holds the items "Milk" and "Bread"
    And Anna has a personal note "Holiday menu"
    When Anna opens the linked items of the list "Groceries" on a desktop
    And Anna links the "Note" "Holiday menu" in the link picker of the list
    Then Anna is shown the message "Note linked"
    And the linked items of the list show "Holiday menu" with the type "Note"

  Scenario: A linked note shows as linked in the picker
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has linked the list "Groceries" to the note "Holiday menu"
    When Anna opens the linked items of the list "Groceries" on a desktop
    And Anna opens the link picker of the list
    And Anna searches the notes in the link picker of the list for "Holiday"
    Then the link picker of the list marks "Holiday menu" as linked

  Scenario: I link a file from the list
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    And Anna has a file "Recipe.pdf" in the family drive of "Home"
    When Anna opens the linked items of the list "Groceries" on a desktop
    And Anna links the "File" "Recipe.pdf" in the link picker of the list
    Then the linked items of the list show "Recipe.pdf" with the type "File"

  Scenario: I link an event from the list
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has an event "Dinner party" in a family calendar of "Home"
    When Anna opens the linked items of the list "Groceries" on a desktop
    And Anna links the "Event" "Dinner party" in the link picker of the list
    Then the linked items of the list show "Dinner party" with the type "Event"

  @screen:lists-mobile-links
  Scenario: On a phone I link a note from the Links tab
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And the list "Groceries" holds the items "Milk" and "Bread"
    And Anna has a personal note "Holiday menu"
    When Anna opens the Links tab of the list "Groceries" on a phone
    Then the linked items of the list are empty
    When Anna links the "Note" "Holiday menu" in the link picker of the list
    Then the linked items of the list show "Holiday menu" with the type "Note"

  Scenario: I remove a link from the list
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has linked the list "Groceries" to the note "Holiday menu"
    When Anna opens the linked items of the list "Groceries" on a desktop
    And Anna removes "Holiday menu" from the linked items of the list
    Then the linked items of the list are empty
    And Anna sees no list "Groceries" in the links of the note "Holiday menu"
    And Anna still has the list "Groceries" and the note "Holiday menu"

  Scenario: Removing a linked event from the list clears it from the event card
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has an event "Dinner party" in a family calendar of "Home"
    And Anna has linked the list "Groceries" to the event "Dinner party"
    When Anna opens the linked items of the list "Groceries" on a desktop
    Then the event card of the list shows "Dinner party"
    When Anna removes "Dinner party" from the linked items of the list
    Then the event card of the list no longer shows "Dinner party"

  Scenario: I remove the link to a list from a note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has linked the list "Groceries" to the note "Holiday menu"
    When Anna removes the list "Groceries" from the links of the note page "Holiday menu"
    Then Anna sees no note "Holiday menu" in the links of the list "Groceries"

  Scenario: I remove the link to a list from a file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    And Anna has a file "Recipe.pdf" in the family drive of "Home"
    And Anna has linked the list "Groceries" to the file "Recipe.pdf"
    When Anna removes the list "Groceries" from the links of the file page "Recipe.pdf"
    Then Anna sees no file "Recipe.pdf" in the links of the list "Groceries"

  Scenario: I remove the link to a list from an event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has an event "Dinner party" in a family calendar of "Home"
    And Anna has linked the list "Groceries" to the event "Dinner party"
    When Anna removes the list "Groceries" from the links of the event form "Dinner party"
    Then Anna sees no event "Dinner party" in the links of the list "Groceries"

  Scenario: A linked list opens from a note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has linked the list "Groceries" to the note "Holiday menu"
    When Anna opens the list "Groceries" from the links of the note page "Holiday menu"
    Then the list "Groceries" is shown

  Scenario: A linked list opens from a file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    And Anna has a file "Recipe.pdf" in the family drive of "Home"
    And Anna has linked the list "Groceries" to the file "Recipe.pdf"
    When Anna opens the list "Groceries" from the links of the file page "Recipe.pdf"
    Then the list "Groceries" is shown

  Scenario: A view-only sharee sees the links and cannot change them
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has linked the list "Groceries" to the note "Holiday menu"
    And Anna has shared the list "Groceries" with Ben for viewing
    And Anna has shared the note "Holiday menu" with Ben for viewing
    When Ben opens the linked items of Anna's list "Groceries" on a desktop
    Then the linked items of the list show "Holiday menu" with the type "Note"
    And the linked items of the list offer no changes

  Scenario: On a phone a view-only sharee sees the links and cannot change them
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has linked the list "Groceries" to the note "Holiday menu"
    And Anna has shared the list "Groceries" with Ben for viewing
    And Anna has shared the note "Holiday menu" with Ben for viewing
    When Ben opens the Links tab of Anna's list "Groceries" on a phone
    Then the linked items of the list show "Holiday menu" with the type "Note"
    And the linked items of the list offer no changes

  @a11y
  Scenario: A list with links has no accessibility violations in light and dark
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Holiday menu"
    And Anna has linked the list "Groceries" to the note "Holiday menu"
    When Anna opens the linked items of the list "Groceries" on a desktop
    Then the linked items have no accessibility violations in light and dark
