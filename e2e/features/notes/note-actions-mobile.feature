# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 sections 2, 3, 4 and ADR 0054 section 4, shown on a phone
# as bottom sheets.

@module:notes @ui
Feature: Acting on a note from the phone notes screens

  On a phone each note has a menu that opens as a bottom sheet with the actions
  a person can take. The trash screen lists deleted notes with restore and
  delete for good.

  Scenario: I pin a note from its sheet on the phone
    Given Anna is signed in on a phone
    And Anna prefers the list view
    And Anna has a personal note "Gift ideas"
    And Anna opens the personal folder list on the phone
    When Anna opens the actions sheet for the note "Gift ideas"
    And Anna pins the note from the actions sheet
    Then the note "Gift ideas" is pinned

  Scenario: I archive a note from its sheet on the phone
    Given Anna is signed in on a phone
    And Anna prefers the list view
    And Anna has a personal note "Old recipes"
    And Anna opens the personal folder list on the phone
    When Anna opens the actions sheet for the note "Old recipes"
    And Anna archives the note from the actions sheet
    Then Anna sees no note "Old recipes" in her personal notes

  Scenario: I move a note to a folder from its sheet on the phone
    Given Anna is signed in on a phone
    And Anna prefers the list view
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes"
    And Anna opens the personal folder list on the phone
    When Anna opens the actions sheet for the note "Pancakes"
    And Anna moves the note "Pancakes" to the folder "Recipes" from the actions sheet
    Then Anna sees the note "Pancakes" in the folder "Recipes"

  Scenario: I mark a note as a to-do from its sheet on the phone
    Given Anna is signed in on a phone
    And Anna prefers the list view
    And Anna has a personal note "Call the plumber"
    And Anna opens the personal folder list on the phone
    When Anna opens the actions sheet for the note "Call the plumber"
    And Anna marks the note as a to-do from the actions sheet
    Then the note "Call the plumber" is marked as a to-do

  Scenario: Moving a note to the trash from its sheet asks for confirmation
    Given Anna is signed in on a phone
    And Anna prefers the list view
    And Anna has a personal note "Gift ideas"
    And Anna opens the personal folder list on the phone
    When Anna opens the actions sheet for the note "Gift ideas"
    And Anna moves the note to the trash from the actions sheet
    Then Anna is asked to confirm moving the note to the trash
    And Anna confirms moving the note to the trash
    And Anna sees no note "Gift ideas" in her personal notes

  Scenario: I restore a note from the phone trash screen
    Given Anna is signed in on a phone
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    And Anna opens the trash screen on the phone
    When Anna restores the note "Gift ideas" from the trash screen
    Then Anna sees no note "Gift ideas" on the trash screen

  Scenario: Deleting a note for good on the phone says it cannot be undone
    Given Anna is signed in on a phone
    And Anna has a personal note "Gift ideas"
    And Anna has deleted the note "Gift ideas"
    And Anna opens the trash screen on the phone
    When Anna asks to delete the note "Gift ideas" for good
    Then Anna is told this cannot be undone
    And Anna confirms deleting the note "Gift ideas" for good in the dialog
    And Anna sees no note "Gift ideas" on the trash screen

  Scenario: I rename a folder from the Folders screen on the phone
    Given Anna is signed in on a phone
    And Anna has a personal note folder "Recipes"
    And Anna opens the Folders screen on the phone
    When Anna renames the note folder "Recipes" to "Cooking" from its actions sheet
    Then Anna sees the note folder "Cooking" on the Folders screen

  Scenario: I move a folder to the trash from the Folders screen on the phone
    Given Anna is signed in on a phone
    And Anna has a personal note folder "Recipes"
    And Anna opens the Folders screen on the phone
    When Anna moves the note folder "Recipes" to the trash from its actions sheet
    Then Anna sees no note folder "Recipes" on the Folders screen

  @wip
  Scenario: The note actions sheet lists its actions as menu rows and marks moving to the trash as destructive
    Given Anna is signed in on a phone
    And Anna prefers the list view
    And Anna has a personal note "Gift ideas"
    And Anna opens the personal folder list on the phone
    When Anna opens the actions sheet for the note "Gift ideas"
    Then Anna sees the actions sheet title as a heading
    And Anna sees the actions as menu rows without a filled background
    And Anna sees "Move to trash" marked as destructive

  @a11y
  Scenario: The note actions sheet has no accessibility problems in light and dark mode
    Given Anna is signed in on a phone
    And Anna prefers the list view
    And Anna has a personal note "Gift ideas"
    And Anna opens the personal folder list on the phone
    When Anna opens the actions sheet for the note "Gift ideas"
    Then the note actions sheet has no accessibility problems in light mode
    And the note actions sheet has no accessibility problems in dark mode
