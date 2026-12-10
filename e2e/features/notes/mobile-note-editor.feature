# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0062 (formatting toolbar buttons and markdown preview), ADR 0053
# (plain markdown content, version check on save), ADR 0054 (note sharing).

@module:notes @ui @wip
Feature: The phone note editor

  On a phone a note opens full screen, reusing the desktop editor. The top bar
  leads back to the folder the note came from, the formatting toolbar sits at the
  bottom above the on-screen keyboard, and saving and conflicts work as on desktop.

  @screen:notes-mobile-editor
  Scenario: Opening a note on a phone shows a full-screen editor without the app chrome
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with this markdown:
      """
      # Shopping

      - Wooden spoon
      """
    When Anna opens the note "Gift ideas" in the editor on a phone
    Then Anna sees the note editor full screen without the app header or the tab bar
    And Anna sees the title "Gift ideas"
    And Anna sees the heading "Shopping"

  Scenario: The back control returns to the folder list the note was opened from
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    And Anna opens the folder "Recipes" on a phone
    And Anna opens the note "Soup" from the folder list on a phone
    When Anna goes back from the note to the folder list
    Then the folder list title reads "Recipes"

  Scenario: The top bar shows the back control and the Preview and Raw toggle
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    Then Anna sees the back control labelled with the folder "All Notes"
    And Anna sees the Preview and Raw toggle in the top bar

  Scenario: Typing in Raw on a phone saves after a pause and the indicator reads Saved
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    And Anna switches the note to Raw
    And Anna types " and a scarf" at the end of the note
    Then the saved note "Gift ideas" has the content "Wooden spoon and a scarf"
    And Anna sees that the note is saved

  @screen:notes-mobile-editor-raw
  Scenario: The formatting toolbar is docked at the bottom and bold wraps the selection
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    And Anna switches the note to Raw
    Then Anna sees the formatting toolbar docked at the bottom of the screen
    When Anna selects "Wooden" and presses the bold button
    Then the saved note "Gift ideas" has the content "**Wooden** spoon"

  Scenario: The formatting toolbar stays above the on-screen keyboard
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    And the on-screen keyboard opens on the phone
    Then the formatting toolbar sits above the on-screen keyboard

  @screen:notes-mobile-editor-conflict
  Scenario: A conflict on the phone shows the notice with Reload and Keep mine as a copy
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    And Anna has changed the note "Gift ideas" on another device to the content "Wooden spoon and a scarf"
    And Anna types " and a lamp" at the end of the note
    Then Anna sees the conflict notice
    And Anna sees the Reload and Keep mine as a copy choices in the conflict notice
    When Anna chooses Reload in the conflict notice
    Then Anna sees the content "Wooden spoon and a scarf" in the note

  Scenario: A note that can only be read on the phone shows no toolbar and no save indicator
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna shares the note "Gift ideas" with Ben Nowak for viewing
    When Ben opens the note "Gift ideas" in the editor on a phone
    Then Ben sees the title "Gift ideas" as read-only text
    And Ben sees no formatting toolbar on the phone
    And Ben sees no save indicator on the phone

  @a11y
  Scenario: The phone editor has no accessibility problems and its touch targets are large enough
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with this markdown:
      """
      # Shopping

      - Wooden spoon
      """
    When Anna opens the note "Gift ideas" in the editor on a phone
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme
    And the top bar controls are at least 44 pixels in size
