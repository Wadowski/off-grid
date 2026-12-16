# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes @ui
Feature: The phone note editor

  On a phone a note opens in the editor under the app header, above the bottom tab
  bar. The top bar leads back to the folder the note came from, the formatting
  toolbar sits directly above the tab bar and above the on-screen keyboard, and
  saving and conflicts work as on desktop.

  @screen:notes-mobile-editor
  @smoke
  @wip
  Scenario: Opening a note on a phone shows the editor with the app header and the tab bar
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with this markdown:
      """
      # Shopping

      - Wooden spoon
      """
    When Anna opens the note "Gift ideas" in the editor on a phone
    Then Anna sees the note editor with the app header and the tab bar
    And Anna sees the title "Gift ideas"

  @wip
  Scenario: The editor top bar sits below the app header and is not covered by it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    Then Anna sees the editor top bar below the app header

  Scenario: The back control returns to the folder list the note was opened from
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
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

  @wip
  Scenario: The top bar splits into two rows with the back control and the toggle above the other actions
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    Then Anna sees the back control and the Preview and Raw toggle in the first row
    And Anna sees the note actions in a second row below it

  Scenario: Typing in Raw on a phone saves after a pause and the indicator reads Saved
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    And Anna switches the note to Raw
    And Anna types " and a scarf" at the end of the note
    Then the saved note "Gift ideas" has the content "Wooden spoon and a scarf"
    And Anna sees that the note is saved

  @screen:notes-mobile-editor-raw
  @wip
  Scenario: The formatting toolbar sits directly above the tab bar and bold wraps the selection
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    And Anna switches the note to Raw
    Then Anna sees the formatting toolbar directly above the tab bar
    When Anna selects "Wooden" and presses the bold button
    Then the saved note "Gift ideas" has the content "**Wooden** spoon"

  @wip
  Scenario: The formatting toolbar stays above the on-screen keyboard and the tab bar hides
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor on a phone
    And the on-screen keyboard opens on a phone
    Then the formatting toolbar sits above the on-screen keyboard
    And Anna does not see the tab bar while the keyboard is open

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

  @wip
  Scenario: A note that can only be read on the phone shows no toolbar and no save indicator
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna shares the note "Gift ideas" with Ben Nowak for viewing
    When Ben opens the note "Gift ideas" in the editor on a phone
    Then Ben sees the title "Gift ideas" as read-only text
    And Ben sees no formatting toolbar on a phone
    And Ben sees no save indicator on a phone
    And Ben sees the tab bar on a phone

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
