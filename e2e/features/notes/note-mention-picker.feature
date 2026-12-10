# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0057 (plain-text mentions, the audience, ignored and ambiguous
# names, the mentionables endpoint), ADR 0054 (note sharing, view-only sharees),
# ADR 0062 (markdown preview rendering).

@module:notes @ui
Feature: Mention picker in the note editor

  While a person writes a note in Raw, typing @ offers the people who can see
  that note. Picking one writes their name as plain text. The picker never lists
  the author or anyone outside the note's audience, and it stays off where text
  is not being written.

  @wip
  @screen:notes-desktop-editor-mention-picker
  Scenario: Typing @ lists the people who can see the family note but not the author
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types "@" at the end of the note
    Then Anna sees the people picker listing "Ben"
    And Anna sees the people picker without "Anna"
    And Anna sees the people picker without "Cara"

  @wip
  Scenario: Typing letters after @ filters the people picker
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna and Dora are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types "@do" at the end of the note
    Then Anna sees the people picker listing "Dora"
    And Anna sees the people picker without "Ben"

  @wip
  Scenario: Typing text that matches nobody closes the people picker
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types "@zzz" at the end of the note
    Then Anna sees no people picker

  @wip
  Scenario: Picking a person with the keyboard writes their name and saves the note
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "Pasta"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types " @be" at the end of the note
    And Anna presses Enter in the people picker
    Then the saved note "Weekly menu" has the content "Pasta @Ben "
    And Anna sees that the note is saved

  @wip
  Scenario: Escape closes the people picker and keeps the text as typed
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "Pasta"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types " @be" at the end of the note
    And Anna presses Escape
    Then Anna sees no people picker
    And the editor text reads "Pasta @be"

  @wip
  @screen:notes-mobile-editor-mention-picker
  Scenario: Tapping a person on a phone writes their name
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "Pasta"
    When Anna opens the note "Weekly menu" in the editor on a phone
    And Anna switches the note to Raw
    And Anna types " @be" at the end of the note
    And Anna taps "Ben" in the people picker
    Then the saved note "Weekly menu" has the content "Pasta @Ben "

  @wip
  Scenario: Two family members with the same name are both listed and can be picked
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Ben and another member named "Ben" are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "Pasta"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types " @ben" at the end of the note
    Then Anna sees two people picker rows named "Ben" with the same-name caption
    When Anna presses Enter in the people picker
    Then the saved note "Weekly menu" has the content "Pasta @Ben "

  @wip
  Scenario: A person who cannot see the note is not listed
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    And Anna has shared the note "Weekly menu" with Cara for editing
    When Cara opens the note "Weekly menu" in Raw
    And Cara types "@" at the end of the note
    Then Cara sees the people picker listing "Anna"
    And Cara sees the people picker without "Cara"
    And Cara sees the people picker without "Ben"

  @wip
  Scenario: A view-only sharee gets no people picker and sees the mention as plain text
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home" with the content "@Ben please buy the pasta"
    And Anna has shared the note "Weekly menu" with Cara to view only
    When Cara opens the note "Weekly menu" in the shared notes
    Then Cara sees the text "@Ben please buy the pasta" in plain text

  @wip
  Scenario: The people picker stays off in Preview
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "Pasta"
    When Anna opens the note "Weekly menu" in the editor
    And Anna types "@" in the Preview text
    Then Anna sees no people picker

  @wip
  Scenario: The people picker stays off inside inline code
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "`Pasta"
    When Anna opens the note "Weekly menu" in Raw
    And Anna types " @be" at the end of the note
    Then Anna sees no people picker

  @wip
  Scenario: Preview shows a mention of a family member as a name chip
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "@Ben please buy the pasta"
    When Anna opens the note "Weekly menu" in the editor
    Then Anna sees the name chip "@Ben" in the preview

  @wip
  Scenario: Preview leaves an ambiguous name as plain text
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Ben and another member named "Ben" are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home" with the content "@Ben please buy the pasta"
    When Anna opens the note "Weekly menu" in the editor
    Then Anna sees the text "@Ben please buy the pasta" in plain text
