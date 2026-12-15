# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 sections 2, 3, 4 (pin, archive, folders, trash) and
# ADR 0054 section 4 (a copy is made when a note moves to another owner).

@module:notes @ui
Feature: Acting on a note from the desktop notes screen

  The note editor and each note card have a menu with the actions a person
  can take on a note: pin, archive, move to a folder, mark as a to-do and
  move to the trash. The list, the counts and the editor update at once.

  @a11y @wip
  Scenario: The desktop note actions menu has no accessibility problems in light and dark themes
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    When Anna opens the more menu of the note "Gift ideas"
    Then the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme

  Scenario: I pin a note from the editor menu
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna opens the note "Gift ideas" on the desktop
    When Anna pins the note from the editor menu
    Then the note "Gift ideas" is pinned
    And Anna sees the note "Gift ideas" first in her personal notes

  Scenario: I unpin a note from the note card menu
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has pinned the note "Gift ideas"
    And Anna opens the notes list on the desktop
    When Anna unpins the note "Gift ideas" from its card menu
    Then the note "Gift ideas" is not pinned

  Scenario: I archive a note and it leaves the default list
    Given Anna is signed in
    And Anna has a personal note "Old recipes"
    And Anna opens the note "Old recipes" on the desktop
    When Anna archives the note from the editor menu
    Then Anna sees no note "Old recipes" in her personal notes
    And Anna sees the note "Old recipes" in her archived notes

  Scenario: I unarchive a note from the archived view
    Given Anna is signed in
    And Anna has a personal note "Old recipes"
    And Anna has archived the note "Old recipes"
    And Anna opens the archived notes on the desktop
    When Anna unarchives the note "Old recipes" from its card menu
    Then Anna sees the note "Old recipes" in her personal notes

  Scenario: I move a note into a folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes"
    And Anna opens the note "Pancakes" on the desktop
    When Anna moves the note "Pancakes" to the folder "Recipes"
    Then Anna sees the note "Pancakes" in the folder "Recipes"

  Scenario: Moving a note to a family copies it and says so
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Packing list"
    And Anna opens the note "Packing list" on the desktop
    When Anna moves the note "Packing list" to the family "Home"
    Then Anna is told the note was moved to another owner
    And Anna sees the note "Packing list" in the family "Home"

  Scenario: I mark a note as a to-do from the editor menu
    Given Anna is signed in
    And Anna has a personal note "Call the plumber"
    And Anna opens the note "Call the plumber" on the desktop
    When Anna marks the note as a to-do from the editor menu
    Then the note "Call the plumber" is marked as a to-do

  Scenario: Deleting a note asks for confirmation first
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna opens the note "Gift ideas" on the desktop
    When Anna asks to move the note "Gift ideas" to the trash
    Then Anna is asked to confirm moving the note to the trash
    And Anna sees no change to the note "Gift ideas" yet

  Scenario: I delete a note from its card menu and it goes to the trash
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna opens the notes list on the desktop
    When Anna moves the note "Gift ideas" to the trash from its card menu
    Then Anna sees no note "Gift ideas" in her personal notes
    And Anna sees the note "Gift ideas" in her note trash

  Scenario: The trash view lists a deleted note with restore and delete for good
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    When Anna opens the note trash on the desktop
    Then Anna sees the note "Gift ideas" with the actions "Restore" and "Delete for good"

  Scenario: I restore a note from the trash view
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    And Anna opens the note trash on the desktop
    When Anna restores the note "Gift ideas" from the trash view
    Then Anna sees no note "Gift ideas" in her note trash
    And Anna sees the note "Gift ideas" in her personal notes

  Scenario: Deleting a note for good asks for confirmation and says it cannot be undone
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    And Anna opens the note trash on the desktop
    When Anna asks to delete the note "Gift ideas" for good
    Then Anna is told this cannot be undone

  Scenario: A note deleted for good is gone
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    And Anna opens the note trash on the desktop
    When Anna asks to delete the note "Gift ideas" for good
    And Anna confirms deleting the note "Gift ideas" for good in the dialog
    Then Anna sees no note "Gift ideas" in her note trash
    And Anna sees the note "Gift ideas" in no list

  Scenario: I create a subfolder inside the selected folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna selects the personal folder "Recipes"
    When Anna creates the folder "Desserts" inside "Recipes" from the rail
    Then Anna sees the note folder "Desserts" inside "Recipes"

  Scenario: I rename a folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    When Anna renames the note folder "Recipes" to "Cooking"
    Then Anna sees the note folder "Cooking" in her rail

  Scenario: Renaming a folder to a name a sibling already has shows an error
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note folder "Cooking"
    When Anna tries to rename the note folder "Recipes" to "Cooking"
    Then Anna is told the folder name is already used here

  Scenario: I delete a folder to the trash after confirming
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    When Anna moves the note folder "Recipes" to the trash
    Then Anna is asked to confirm moving the note folder to the trash
    When Anna confirms moving the note folder to the trash
    Then Anna sees no note folder "Recipes" in her rail

  Scenario: A read-only shared note has no actions menu
    Given Anna is signed in
    And Ben has shared the note "Weekly menu" with Anna as read only
    When Anna opens the note "Weekly menu" on the desktop
    Then Anna sees no note actions menu

  Scenario: A failed action shows an error and leaves the note unchanged
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna opens the note "Gift ideas" on the desktop
    And the pin request for the note "Gift ideas" fails
    When Anna tries to pin the note from the editor menu
    Then Anna is told the action failed
    And the note "Gift ideas" is not pinned
