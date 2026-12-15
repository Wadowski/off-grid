# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0057 (plain-text mentions, the audience, the mentionables
# endpoint), ADR 0054 (note sharing), ADR 0062 (markdown preview rendering).

@module:notes @ui
Feature: Mention picker in the note editor

  While a person writes a note in Raw, typing @ offers the people who can see
  that note. Picking one writes their name as plain text. The picker never lists
  the author or anyone outside the note's audience.

  @screen:notes-desktop-editor-mention-picker
  Scenario: Typing @ lists the people who can see the family note but not the author
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of Anna's family "Home"
    And Cara belongs to a family of her own
    And Anna writes a family note "Weekly menu" in the family "Home" with the content "Pasta "
    And the people who can see the family note "Weekly menu" include "Ben"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types "@" at the end of the note
    Then Anna sees the people picker listing "Ben"
    And Anna sees the people picker without "Anna"
    And Anna sees the people picker without "Cara"

  @a11y @wip
  Scenario: The people picker has no accessibility problems in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of Anna's family "Home"
    And Anna writes a family note "Weekly menu" in the family "Home" with the content "Pasta "
    And the people who can see the family note "Weekly menu" include "Ben"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types "@" at the end of the note
    Then Anna sees the people picker listing "Ben"
    And the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme

  Scenario: Typing letters after @ narrows the list, and text that matches nobody closes it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of Anna's family "Home"
    And Anna writes a family note "Weekly menu" in the family "Home" with the content "Pasta"
    And the people who can see the family note "Weekly menu" include "Ben"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types " @be" at the end of the note
    Then Anna sees the people picker listing "Ben"
    When Anna types "zzz" at the end of the note
    Then Anna sees no people picker

  Scenario: Picking a person with the keyboard writes their name and saves the note
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of Anna's family "Home"
    And Anna writes a family note "Weekly menu" in the family "Home" with the content "Pasta"
    And the people who can see the family note "Weekly menu" include "Ben"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types " @be" at the end of the note
    And Anna presses Enter in the people picker
    Then the saved note "Weekly menu" has the content "Pasta @Ben "
    And Anna sees that the note is saved

  Scenario: Escape closes the people picker and keeps the text as typed
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of Anna's family "Home"
    And Anna writes a family note "Weekly menu" in the family "Home" with the content "Pasta"
    And the people who can see the family note "Weekly menu" include "Ben"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types " @be" at the end of the note
    And Anna closes the people picker with Escape
    Then Anna sees no people picker
    And the editor text reads "Pasta @be"

  @screen:notes-mobile-editor-mention-picker
  Scenario: Tapping a person on a phone writes their name
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of Anna's family "Home"
    And Anna writes a family note "Weekly menu" in the family "Home" with the content "Pasta"
    And the people who can see the family note "Weekly menu" include "Ben"
    When Anna opens the note "Weekly menu" in the editor on a phone
    And Anna switches the note to Raw
    And Anna types " @be" at the end of the note
    And Anna taps "Ben" in the people picker
    Then the saved note "Weekly menu" has the content "Pasta @Ben "

  Scenario: Preview shows a mention of a family member as a name chip
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of Anna's family "Home"
    And Anna writes a family note "Weekly menu" in the family "Home" with the content "@Ben please buy the pasta"
    And the people who can see the family note "Weekly menu" include "Ben"
    When Anna opens the note "Weekly menu" in the editor
    Then Anna sees the name chip "@Ben" in the preview
