# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui
Feature: Closing a dialog by clicking the backdrop

  A click on the dimmed area outside a dialog closes it, the same as its close
  control. A dialog with typed input that is not saved asks before it closes, so
  nothing typed is lost by accident. A dialog that is busy saving or deleting
  stays open until the work is done.

  Scenario: Clicking the backdrop closes the note actions sheet on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And a 390 px wide screen
    And Anna has a personal note "Groceries" without a tag
    When Anna opens the actions sheet for the note "Groceries" on a phone
    And Anna clicks the backdrop outside the sheet
    Then the note actions sheet is closed

  Scenario: Clicking the backdrop closes an empty New folder dialog on a desktop
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    And Anna clicks the backdrop outside the New folder dialog
    Then the New folder dialog is closed

  Scenario: Clicking inside a dialog keeps it open
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    And Anna clicks inside the New folder dialog
    Then the New folder dialog is open

  Scenario: Clicking the backdrop with a typed name asks before discarding it
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    And Anna types "Holiday" as the folder name
    And Anna clicks the backdrop outside the New folder dialog
    Then Anna is asked to discard her changes

  Scenario: Keeping the editing returns to the dialog with the typed name intact
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    And Anna types "Holiday" as the folder name
    And Anna clicks the backdrop outside the New folder dialog
    And Anna chooses Keep editing
    Then the New folder dialog is open
    And the folder name field shows "Holiday"

  Scenario: Discarding the changes closes the dialog
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    And Anna types "Holiday" as the folder name
    And Anna clicks the backdrop outside the New folder dialog
    And Anna chooses Discard
    Then the New folder dialog is closed

  Scenario: Escape with a typed name asks before discarding it
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    And Anna types "Holiday" as the folder name
    And Anna presses Escape in the New folder dialog
    Then Anna is asked to discard her changes

  Scenario: Clicking the backdrop closes a delete confirmation
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a calendar event "Dentist"
    When Anna opens the event "Dentist"
    And Anna chooses Delete
    And Anna clicks the backdrop outside the delete confirmation
    Then the delete confirmation is closed
    And the event "Dentist" is still on the calendar
