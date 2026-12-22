# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes @ui
Feature: Marking a note as to-do and the to-do view on desktop and phone

  A person marks a note as a to-do from the note details, optionally with an end
  date. The to-do view lists the flagged notes with their end dates.

  @wip @screen:notes-todo-flag-desktop
  Scenario: The note details offer a Mark as to-do button
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return"
    When Anna opens the note "Tax return" on a desktop screen
    Then the note details show the button "Mark as to-do"

  @wip @screen:notes-todo-flag-desktop
  Scenario: Marking opens a dialog with an optional end date
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return"
    When Anna opens the note "Tax return" on a desktop screen
    And Anna clicks the button "Mark as to-do"
    Then the dialog "Mark as to-do" is open with the field "End date (optional)"
    And the field "End date (optional)" has focus

  @wip
  Scenario: I confirm without a date and the note is flagged
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Call the plumber"
    When Anna opens the note "Call the plumber" on a desktop screen
    And Anna clicks the button "Mark as to-do"
    And Anna clicks the button "Mark as to-do" in the dialog
    Then the dialog is closed
    And the note details show the pressed button "To-do"
    And a status message "Added to your to-do list" is shown

  @wip
  Scenario: I confirm with a date and the note shows the due chip
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return"
    When Anna opens the note "Tax return" on a desktop screen
    And Anna clicks the button "Mark as to-do"
    And Anna enters the end date "2026-12-20" in the dialog
    And Anna clicks the button "Mark as to-do" in the dialog
    Then the note details show the due chip "Due Dec 20"

  @wip
  Scenario: I cancel the dialog and nothing changes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Call the plumber"
    When Anna opens the note "Call the plumber" on a desktop screen
    And Anna clicks the button "Mark as to-do"
    And Anna clicks the button "Cancel" in the dialog
    Then the dialog is closed
    And the note details show the button "Mark as to-do"

  @wip
  Scenario: Escape closes the dialog and focus returns to the button
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Call the plumber"
    When Anna opens the note "Call the plumber" on a desktop screen
    And Anna clicks the button "Mark as to-do"
    And Anna presses Escape
    Then the dialog is closed
    And the button "Mark as to-do" has focus

  @wip
  Scenario: A failed save keeps the dialog open and shows an error
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Call the plumber"
    And the server refuses the to-do change for "Call the plumber"
    When Anna opens the note "Call the plumber" on a desktop screen
    And Anna clicks the button "Mark as to-do"
    And Anna clicks the button "Mark as to-do" in the dialog
    Then the dialog is open
    And the dialog shows the alert "The to-do could not be saved. Try again."

  @wip
  Scenario: Removing the to-do flag takes one click and no dialog
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Call the plumber" that is a to-do without an end date
    When Anna opens the note "Call the plumber" on a desktop screen
    And Anna clicks the pressed button "To-do"
    Then no dialog is open
    And the note details show the button "Mark as to-do"
    And a status message "Removed from your to-do list" is shown

  @wip
  Scenario: I change the end date from the due chip
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna opens the note "Tax return" on a desktop screen
    And Anna clicks the due chip "Due Dec 20"
    And Anna enters the end date "2026-12-31" in the dialog
    And Anna clicks the button "Save" in the dialog
    Then the note details show the due chip "Due Dec 31"

  @a11y @wip
  Scenario: The to-do dialog has no accessibility problems in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return"
    When Anna opens the note "Tax return" on a desktop screen
    And Anna clicks the button "Mark as to-do"
    Then the dialog "Mark as to-do" is open with the field "End date (optional)"
    And the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme

  @a11y @wip
  Scenario: The to-do view on a desktop screen has no accessibility problems in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna opens the to-do view on a desktop screen
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme

  @a11y @wip
  Scenario: The to-do view on a phone has no accessibility problems in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna opens the to-do view on a phone screen
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme

  @screen:notes-todo-desktop
  Scenario: The rail shows the to-do count
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    And Anna has a personal note "Lasagne" with the content "Layer the sauce"
    When Anna opens the notes page on a desktop screen
    Then the collections rail shows the To-do entry with a count of 1

  @screen:notes-todo-mobile
  Scenario: The phone Folders screen shows the to-do count
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna opens the notes folders page on a phone screen
    Then the folders page shows the To-do card with a count of 1

  @screen:notes-todo-desktop
  Scenario: The to-do view lists flagged notes with their due dates
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna is a member of the family "Kowalski"
    And Anna has a personal note "Tax return" that is a to-do with the end date "{in 3 days}"
    And Anna has a note "Shopping" that is a to-do without an end date in the family "Kowalski"
    When Anna opens the to-do view on a desktop screen
    Then the to-do list shows the card "Tax return" with the due label "Due {in 3 days}"
    And the to-do list shows the card "Shopping" with the owner label "Kowalski" and the label "No end date"

  @screen:notes-todo-desktop
  Scenario: An overdue to-do is labelled overdue in text
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Old form" that is a to-do with the end date "2026-11-01"
    When Anna opens the to-do view on a desktop screen
    Then the to-do list shows the card "Old form" with the due label "Overdue, Nov 1"

  @screen:notes-todo-mobile
  Scenario: The to-do view is empty until I flag a note
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the to-do view on a phone screen
    Then the to-do view shows the empty message "Mark a note as to-do and it shows up here."

  @screen:notes-todo-mobile
  Scenario: The to-do view shows an error with retry
    Given I am signed in as "Anna Kowalska", a regular member
    And the server fails to list the to-dos
    When Anna opens the to-do view on a phone screen
    Then the to-do view shows an error with a retry button

  Scenario: Marking a to-do as done removes it from the to-do view
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Call the plumber" that is a to-do without an end date
    When Anna opens the to-do view on a desktop screen
    And Anna clicks the button "Mark done" on the card "Call the plumber"
    Then the to-do view does not show the card "Call the plumber"

  @wip
  Scenario: The to-do button is not offered on a shared note I can only read
    Given I am signed in as "Ben Nowak", a regular member
    And Anna has a personal note "Packing" shared with Ben for viewing
    When Ben opens the note "Packing" on a desktop screen
    Then the note details do not show the button "Mark as to-do"
