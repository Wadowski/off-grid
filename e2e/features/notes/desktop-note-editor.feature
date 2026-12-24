# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 sections 2 and 5 (plain markdown content, version check on
# save), ADR 0054 (note sharing), ADR 0057 (plain-text mentions), ADR 0062
# (markdown preview rendering and sanitizing).

@module:notes @ui
Feature: Desktop note editor

  A person opens a note in the editor, reads it as formatted text or edits its
  markdown source, and every change is saved without a button. A save that is
  based on an old version is refused and the person chooses what happens next.

  @screen:notes-desktop-editor
  Scenario: Opening a note shows its title, owner line, rendered content and footer
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with this markdown:
      """
      # Shopping

      - Wooden spoon
      """
    When Anna opens the note "Gift ideas" in the editor
    Then Anna sees the title "Gift ideas"
    And Anna sees the owner line "Personal"
    And Anna sees the heading "Shopping"
    And Anna sees the list item "Wooden spoon"
    And Anna sees the creation date of the note in the footer

  @screen:notes-desktop-editor-raw
  Scenario: Raw shows the markdown source and Preview renders the formatting
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Recipes" with this markdown:
      """
      > Keep it simple

      - [x] Flour
      - [ ] Eggs

      `whisk`

      [Guide](https://example.test/guide)
      """
    When Anna opens the note "Recipes" in the editor
    And Anna switches the note to Raw
    Then Anna sees the markdown source "- [x] Flour"
    When Anna switches the note to Preview
    Then Anna sees a quote "Keep it simple"
    And Anna sees the checked item "Flour"
    And Anna sees the unchecked item "Eggs"
    And Anna sees the code "whisk"
    And Anna sees the link "Guide"

  Scenario: An existing note still opens in Preview
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    Then Anna sees the note in Preview
    And the note editor is not focused

  Scenario: Typing in Raw saves after a pause and the indicator reads Saved
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in Raw
    And Anna types " and a scarf" at the end of the note
    Then the saved note "Gift ideas" has the content "Wooden spoon and a scarf"
    And Anna sees that the note is saved

  @screen:notes-desktop-editor
  Scenario: Renaming the title saves it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    And Anna renames the note to "Birthday ideas" and pauses
    Then the saved note "Gift ideas" has the title "Birthday ideas"
    And Anna sees the title "Birthday ideas"

  Scenario: A script in a note never runs and is not shown as an element
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Unsafe" with hostile markdown
    When Anna opens the note "Unsafe" in the editor
    Then the note never runs its script
    And Anna sees no image in the note
    And Anna sees "Click" as plain text without a link

  @screen:notes-desktop-editor-conflict
  Scenario: A save based on an old version shows the conflict notice
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    And Anna has changed the note "Gift ideas" on another device to the content "Wooden spoon and a scarf"
    And Anna types " and a lamp" at the end of the note
    Then Anna sees the conflict notice
    And Anna sees that the conflict notice shows no note content
    And the saved note "Gift ideas" has the content "Wooden spoon and a scarf"

  Scenario: Reload in the conflict notice shows the saved version
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    And Anna has changed the note "Gift ideas" on another device to the content "Wooden spoon and a scarf"
    And Anna types " and a lamp" at the end of the note
    Then Anna sees the conflict notice
    When Anna chooses Reload in the conflict notice
    Then Anna sees the content "Wooden spoon and a scarf" in the note

  Scenario: Keep mine as a copy creates a note with my content and leaves the other version in place
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    And Anna has changed the note "Gift ideas" on another device to the content "Wooden spoon and a scarf"
    And Anna types " and a lamp" at the end of the note
    Then Anna sees the conflict notice
    When Anna chooses Keep mine as a copy in the conflict notice
    Then Anna sees the title "Copy of Gift ideas"
    And Anna sees the content "Wooden spoon and a lamp" in the note
    And the saved note "Gift ideas" has the content "Wooden spoon and a scarf"

  Scenario: A family member edits a family note and sees that it is saved
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna invites Ben Nowak to the family "Home"
    And Anna writes a family note "Shopping" in the family "Home" with the content "Milk"
    When Ben opens the family note "Shopping" in the editor
    And Ben types " and bread" at the end of the note
    Then the saved family note "Shopping" has the content "Milk and bread"
    And Ben sees that the note is saved

  Scenario: A person with a view-only share reads the note and cannot type
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna shares the note "Gift ideas" with Ben Nowak for viewing
    When Ben opens the note "Gift ideas" in the editor
    Then Ben sees the title "Gift ideas" as read-only text
    When Ben switches the note to Raw
    Then Ben sees no formatting toolbar
    And Ben sees the caption "You can read this note but not edit it."

  Scenario: Toolbar bold wraps the selected text
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in Raw
    And Anna selects "Wooden" and presses the bold button
    Then the saved note "Gift ideas" has the content "**Wooden** spoon"

  Scenario: The formatting toolbar is offered only while writing the markdown source
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    Then Anna sees no formatting toolbar
    When Anna switches the note to Raw
    Then Anna sees the formatting toolbar

  Scenario: Toolbar task list turns the line into a task
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in Raw
    And Anna presses the task list button in the toolbar
    Then the saved note "Gift ideas" has the content "- [ ] Wooden spoon"

  Scenario: Cmd or Ctrl plus K inserts a link template
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in Raw
    And Anna presses Control plus K in the note
    Then the saved note "Gift ideas" has the content "Wooden spoon[link](https://)"

  Scenario: The editor shows an error when a note fails to load and offers Try again
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    And loading the note "Gift ideas" fails once
    When Anna opens the note "Gift ideas" in the editor
    Then Anna sees that the note could not be loaded
    When Anna chooses Try again for the note
    Then Anna sees the title "Gift ideas"

  @a11y
  Scenario: The editor has no accessibility problems in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with this markdown:
      """
      # Shopping

      - Wooden spoon
      """
    When Anna opens the note "Gift ideas" in the editor
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme

  @a11y
  Scenario: The mode toggle and the task list button work with the keyboard only
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    And Anna selects Raw with the keyboard
    Then Anna sees the markdown source "Wooden spoon"
    When Anna selects the task list button with the keyboard
    Then the saved note "Gift ideas" has the content "- [ ] Wooden spoon"

  @a11y
  Scenario: The conflict notice can be answered with the keyboard only
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" in the editor
    And Anna has changed the note "Gift ideas" on another device to the content "Wooden spoon and a scarf"
    And Anna types " and a lamp" at the end of the note
    Then Anna sees the conflict notice
    When Anna selects Reload in the conflict notice with the keyboard
    Then Anna sees the content "Wooden spoon and a scarf" in the note

  @screen:notes-editor-preview-todos
  Scenario: Anna ticks an item in Preview and the saved note changes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Travel" with this markdown:
      """
      - [ ] Passport
      - [ ] Charger
      """
    When Anna opens the note "Travel" in the editor
    And Anna ticks the checkbox "Passport" in Preview
    Then the saved note "Travel" has this markdown:
      """
      - [x] Passport
      - [ ] Charger
      """
    And Anna sees the checked item "Passport"
    And Anna sees the unchecked item "Charger"

  Scenario: Anna unticks an item in Preview and the saved note changes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Travel" with the content "- [x] Passport"
    When Anna opens the note "Travel" in the editor
    And Anna unticks the checkbox "Passport" in Preview
    Then the saved note "Travel" has the content "- [ ] Passport"

  Scenario: A ticked item is shown struck through in Preview
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Travel" with the content "- [x] Passport"
    When Anna opens the note "Travel" in the editor
    Then Anna sees the checked item "Passport" struck through

  Scenario: A person with a view-only share sees the checkboxes disabled
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Travel" with the content "- [ ] Passport"
    And Anna shares the note "Travel" with Ben Nowak for viewing
    When Ben opens the note "Travel" in the editor
    Then Ben sees the checkbox "Passport" disabled in Preview

  Scenario: Ticking after the note was changed on another device shows the conflict notice
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna writes a personal note "Travel" with the content "- [ ] Passport"
    When Anna opens the note "Travel" in the editor
    And Anna has changed the note "Travel" on another device to the content "- [ ] Passport and a charger"
    And Anna ticks the checkbox "Passport" in Preview
    Then Anna sees the conflict notice
