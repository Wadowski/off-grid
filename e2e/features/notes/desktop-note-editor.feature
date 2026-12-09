# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 sections 2 and 5 (plain markdown content, version check on
# save), ADR 0057 (plain-text mentions), ADR 0061 (markdown preview rendering and
# sanitizing).

@module:notes @ui
Feature: Desktop note editor

  A person opens a note in the editor, reads it as formatted text or edits its
  markdown source, and every change is saved without a button. A save that is
  based on an old version is refused and the person chooses what happens next.

  @wip @screen:notes-desktop-editor
  Scenario: Opening a note shows its title, owner line, rendered content and footer
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "# Shopping\n\n- Wooden spoon"
    When Anna opens the note "Gift ideas"
    Then Anna sees the title "Gift ideas"
    And Anna sees the heading "Shopping"
    And Anna sees the list item "Wooden spoon"
    And Anna sees the note's creation date in the footer

  @wip @screen:notes-desktop-editor-raw
  Scenario: Raw shows the markdown source and Preview renders the formatting
    Given Anna is signed in
    And Anna has a personal note "Recipes" with the content "> Keep it simple\n\n- [x] Flour\n- [ ] Eggs\n\n`whisk`\n\n[Guide](https://example.test/guide)"
    When Anna opens the note "Recipes"
    And Anna switches the note to Raw
    Then Anna sees the markdown source "- [x] Flour"
    When Anna switches the note to Preview
    Then Anna sees a quote "Keep it simple"
    And Anna sees the checked item "Flour"
    And Anna sees the unchecked item "Eggs"
    And Anna sees the code "whisk"
    And Anna sees the link "Guide"

  @wip
  Scenario: Typing in Raw saves after a pause and the indicator reads Saved
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" in Raw
    When Anna types " and a scarf" into the note and pauses
    Then the note "Gift ideas" has the content "Wooden spoon and a scarf"
    And Anna sees that the note is saved

  @wip @screen:notes-desktop-editor
  Scenario: Renaming the title saves it and the list shows the new title
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas"
    When Anna renames the note to "Birthday ideas" and pauses
    Then the note "Birthday ideas" has the content "Wooden spoon"
    And Anna sees the note "Birthday ideas" in her personal notes

  @wip
  Scenario: A script in the markdown never runs and is not shown as an element
    Given Anna is signed in
    And Anna has a personal note "Unsafe" with the content "<script>window.hacked = true</script>\n\n<img src=x onerror=\"window.hacked = true\">\n\n[Click](javascript:window.hacked=true)"
    When Anna opens the note "Unsafe"
    Then no script runs in the editor
    And Anna sees no image in the note
    And Anna sees the link "Click" that does not open a page

  @wip @screen:notes-desktop-editor-conflict
  Scenario: A save based on an old version shows the conflict notice
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" on her phone
    And Anna has edited the note "Gift ideas" on her laptop to the content "Wooden spoon and a scarf"
    When Anna types " and a lamp" into the note "Gift ideas" on her phone and pauses
    Then Anna sees the conflict notice
    And the conflict notice shows no title and no text of the note
    And the note "Gift ideas" has the content "Wooden spoon and a scarf"

  @wip
  Scenario: Reload in the conflict notice shows the saved version
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" on her phone
    And Anna has edited the note "Gift ideas" on her laptop to the content "Wooden spoon and a scarf"
    And Anna has typed " and a lamp" into the note "Gift ideas" on her phone and paused
    When Anna chooses Reload in the conflict notice
    Then Anna sees the note "Gift ideas" with the content "Wooden spoon and a scarf"

  @wip
  Scenario: Keep mine as a copy creates a note with my text and leaves the other version in place
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" on her phone
    And Anna has edited the note "Gift ideas" on her laptop to the content "Wooden spoon and a scarf"
    And Anna has typed " and a lamp" into the note "Gift ideas" on her phone and paused
    When Anna chooses Keep mine as a copy in the conflict notice
    Then Anna sees a personal note "Copy of Gift ideas" with the content "Wooden spoon and a lamp"
    And the note "Gift ideas" has the content "Wooden spoon and a scarf"

  @wip
  Scenario: A family member edits a family note and sees that it is saved
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family note "Shopping" in the family "Home" with the content "Milk"
    And Ben has opened the family note "Shopping"
    When Ben types " and bread" into the family note "Shopping" and pauses
    Then the family note "Shopping" has the content "Milk and bread"
    And Ben sees that the note is saved

  @wip
  Scenario: A person with a view-only share reads the note and cannot type
    Given Anna is signed in
    And Ben is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben opens the note "Gift ideas"
    Then Ben sees the title "Gift ideas" as read-only text
    And Ben sees no formatting toolbar
    And Ben sees the caption "You can read this note but not edit it."

  @wip
  Scenario: Toolbar bold wraps the selected text
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" in Raw
    When Anna selects "Wooden" and presses the bold button
    Then the note "Gift ideas" has the content "**Wooden** spoon" once it is saved

  @wip
  Scenario: A toolbar press in Preview switches to Raw and applies the format
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas"
    When Anna presses the task list button in the toolbar
    Then Anna sees the markdown source of the note in Raw
    And the note "Gift ideas" has the content "- [ ] Wooden spoon" once it is saved

  @wip
  Scenario: Cmd or Ctrl plus K inserts a link template
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" in Raw
    When Anna presses Control plus K in the note
    Then the note "Gift ideas" has the content "Wooden spoon[link](https://)" once it is saved

  @wip
  Scenario: The editor shows a loading state and offers Try again when a note fails to load
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And loading the note "Gift ideas" fails once
    When Anna opens the note "Gift ideas"
    Then Anna sees that the note could not be loaded
    When Anna chooses Try again
    Then Anna sees the title "Gift ideas"

  @wip @a11y
  Scenario: The editor has no accessibility problems in light and dark themes
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "# Shopping\n\n- Wooden spoon"
    When Anna opens the note "Gift ideas"
    Then the note editor has no accessibility violations in the light theme
    And the note editor has no accessibility violations in the dark theme

  @wip @a11y
  Scenario: The editor can be used with the keyboard only
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas"
    When Anna moves through the note editor with the keyboard only
    Then Anna can switch between Preview and Raw, use every toolbar button and choose the conflict actions
