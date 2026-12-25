# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0057 (plain-text mentions and the audience), ADR 0066 section 4
# (a mention never grants access) and ADR 0083 (the list mentionables endpoint).

@module:lists @ui
Feature: Mention picker in list titles and item text

  While a person writes a list title or an item, typing @ offers the people who
  can see that list. Picking one writes their name as plain text. The picker
  never lists the author or anyone outside the audience of the list.

  Scenario: The title of a new family list offers the family members
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the lists of the family "Kowalski" on a desktop screen
    And Anna starts a new list
    And Anna types "Ask @" into the list title
    Then Anna sees the people picker listing "Ben"
    And Anna sees the people picker without "Anna Kowalska"
    When Anna taps "Ben" in the people picker
    And Anna confirms the new list
    Then the detail title of the list shows the name chip "@Ben"

  Scenario: The title of a new personal list offers nobody
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the lists page on a desktop screen
    And Anna starts a new list
    And Anna types "@" into the list title
    Then the people picker says no one else can see the list

  Scenario: Changing the space of a new list changes the people offered
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna and Cara are both members of the family "Nowak"
    When Anna opens the lists page on a desktop screen
    And Anna starts a new list
    And Anna puts the new list in the space "Kowalski"
    And Anna types "@" into the list title
    Then Anna sees the people picker listing "Ben"
    And Anna sees the people picker without "Cara"
    When Anna puts the new list in the space "Nowak"
    And Anna types "@" into the list title
    Then Anna sees the people picker listing "Cara"
    And Anna sees the people picker without "Ben"
    When Anna puts the new list in the space "Personal"
    And Anna types "@" into the list title
    Then the people picker says no one else can see the list

  Scenario: The title of a new list offers the family members on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the lists page on a phone
    And Anna opens the Shopping collection
    And Anna starts a new list
    And Anna puts the new list in the space "Kowalski"
    And Anna types "Ask @" into the list title
    And Anna taps "Ben" in the people picker
    And Anna confirms the new list
    Then the phone top bar of the list shows the name chip "@Ben"

  Scenario: Escape closes the picker of a title and keeps the dialog open
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna starts renaming the list
    And Anna types "Groceries for @be" into the list title
    And Anna presses Escape in the list title
    Then Anna sees no people picker
    And the rename dialog stays open
    And the list title field reads "Groceries for @be"

  Scenario: Enter picks a person in a title without saving the dialog
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna starts renaming the list
    And Anna types "Groceries for @be" into the list title
    And Anna presses Enter in the list title
    Then the list title field reads "Groceries for @Ben "
    And the rename dialog stays open

  @screen:lists-desktop-mention-picker
  Scenario: The add field offers family members and sharees but not the author or an outsider
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Cara belongs to a family of her own
    And Dan belongs to a family of his own
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And Anna has shared the list "Groceries" with Cara for viewing
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna types "@" into the add field
    Then Anna sees the people picker listing "Ben"
    And Anna sees the people picker listing "Cara"
    And Anna sees the people picker without "Anna Kowalska"
    And Anna sees the people picker without "Dan"

  Scenario: Letters narrow the people, and text that matches nobody closes the picker
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna types "@be" into the add field
    Then Anna sees the people picker listing "Ben"
    When Anna types "@bezzz" into the add field
    Then Anna sees no people picker

  Scenario: Enter picks a person and Enter again adds the item with a name chip
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna types "Coffee @be" into the add field
    And Anna presses Enter in the add field
    Then the add field reads "Coffee @Ben "
    When Anna presses Enter in the add field
    Then the item "Coffee @Ben" shows the name chip "@Ben"

  Scenario: The arrow keys and Tab pick another person
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna and Cara are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    And the people who can see the list "Groceries" include "Cara"
    When Anna opens the list "Groceries" on a desktop
    And Anna types "@" into the add field
    And Anna presses ArrowDown in the add field
    And Anna presses Tab in the add field
    Then the add field reads "@Cara "

  Scenario: Escape closes the picker of the add field and keeps the text
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna types "Coffee @be" into the add field
    And Anna presses Escape in the add field
    Then Anna sees no people picker
    And the add field reads "Coffee @be"

  Scenario: A person picked while editing an item is written into its text
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski" with the item "Coffee"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna edits the item "Coffee" and types "Coffee for @"
    And Anna taps "Ben" in the people picker
    And Anna presses Enter in the item editor
    Then the item "Coffee for @Ben" shows the name chip "@Ben"

  @screen:lists-mobile-mention-picker
  Scenario: Tapping a person on a phone while adding an item writes their name
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a phone
    And Anna types "Coffee @" into the add field
    And Anna taps "Ben" in the people picker
    Then the add field reads "Coffee @Ben "

  Scenario: Stored mentions show as name chips on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    And Anna adds the item "Coffee for @Ben" to the list "Groceries"
    And Anna renames the list "Groceries" to "Groceries for @Ben" in another session
    When Anna opens the list "Groceries" on a phone
    Then the phone top bar of the list shows the name chip "@Ben"
    And the item "Coffee for @Ben" shows the name chip "@Ben"

  Scenario: A list card shows the stored mention of its title
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    And Anna renames the list "Groceries" to "Groceries for @Ben" in another session
    When Anna opens the lists of the family "Kowalski" on a desktop screen
    Then the card of the list "Groceries for @Ben" shows the name chip "@Ben"

  Scenario: A shared list card shows the stored mention of its title
    Given I am signed in as "Ben Kowalski", a regular member
    And Ben belongs to a family of his own
    And Anna has shared the list "Groceries" with Ben as view only with the item "Milk"
    And the people who can see the list "Groceries" include "Ben Kowalski"
    And Ben can see that "Anna" shared the list "Groceries" with him
    And Anna renames the list "Groceries" to "Groceries for @Ben Kowalski" in another session
    When Ben opens the lists Anna shared with him on a desktop screen
    Then the shared card of the list "Groceries for @Ben Kowalski" shows the name chip "@Ben Kowalski"

  @a11y
  Scenario: The open picker has no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a family shopping list "Groceries" in the family "Kowalski"
    And the people who can see the list "Groceries" include "Ben"
    When Anna opens the list "Groceries" on a desktop
    And Anna types "@" into the add field
    Then Anna sees the people picker listing "Ben"
    And the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme
