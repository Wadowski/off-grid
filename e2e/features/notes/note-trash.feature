# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 section 4 (trash is a soft delete; restore returns the
# note to its folder when the folder is live and otherwise to no folder;
# permanent delete is a hard delete; a trashed folder hides its notes).

@module:notes
Feature: Note trash

  Deleting a note moves it to the trash, where it can be restored or deleted
  for good. A note in a trashed folder is hidden together with the folder.

  Scenario: I delete a note and it goes to the trash
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    When Anna deletes the note "Gift ideas"
    Then Anna sees no note "Gift ideas" in her personal notes
    And Anna sees the note "Gift ideas" in her note trash

  Scenario: I restore a note from the trash
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has deleted the note "Gift ideas"
    When Anna restores the note "Gift ideas"
    Then Anna sees the note "Gift ideas" in her personal notes
    And the note "Gift ideas" has the content "Wooden spoon"

  @ui @screen:notes-trash-desktop @wip
  Scenario: The trash on a desktop screen lists a deleted note
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    When Anna opens the note trash on the desktop
    Then Anna sees the note "Gift ideas" in the trash list on the desktop

  @a11y @wip
  Scenario: The trash has no accessibility problems on a desktop screen in light and dark themes
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    When Anna opens the note trash on the desktop
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme

  @a11y @wip
  Scenario: The trash on a phone has no accessibility problems in light and dark themes
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    When Anna opens the trash screen on the phone
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme

  @wip
  Scenario: A restored note returns to its folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes" in the folder "Recipes"
    And Anna has deleted the note "Pancakes"
    When Anna restores the note "Pancakes"
    Then Anna sees the note "Pancakes" in the folder "Recipes"

  @wip
  Scenario: A note restored from a trashed folder has no folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes" in the folder "Recipes"
    And Anna has deleted the note "Pancakes"
    And Anna has deleted the note folder "Recipes"
    When Anna restores the note "Pancakes"
    Then Anna sees the note "Pancakes" with no folder

  @wip
  Scenario: Notes in a trashed folder are hidden
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes" in the folder "Recipes"
    When Anna deletes the note folder "Recipes"
    Then Anna sees no note "Pancakes" in her personal notes

  Scenario: A family member deletes a family note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home"
    When Ben deletes the note "Weekly menu"
    Then Anna sees the note "Weekly menu" in the note trash of the family "Home"

  @wip
  Scenario: Deleting for good asks for confirmation
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    When Anna chooses to delete the note "Gift ideas" for good
    Then Anna is asked to confirm that the note cannot be restored
    And Anna sees the note "Gift ideas" in her note trash

  Scenario: A note deleted for good is gone
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    When Anna confirms deleting the note "Gift ideas" for good
    Then Anna sees no note "Gift ideas" in her note trash
    And Anna cannot restore the note "Gift ideas"
