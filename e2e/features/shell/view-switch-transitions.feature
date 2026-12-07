# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @a11y @ui @motion
Feature: View switch transitions for Files and Calendar

  Switching between the list and grid of a folder cross-fades only the folder
  contents. Switching calendar views cross-fades only the view body. Moving
  through calendar dates slides the view body in the direction of travel. The
  header, breadcrumbs, view controls and view tabs stay still. Browsers without
  view transitions switch at once, and reduced motion turns all of it off.

  Scenario: Switching Files from list to grid cross-fades only the folder contents
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Holiday" holding 40 entries
    When Anna opens the files page on a desktop screen
    And Anna opens the folder "Holiday" from the table
    And Anna switches the folder view to the grid
    Then the folder contents cross-fade
    And the files page header does not animate

  Scenario: Switching Files back to the list cross-fades only the folder contents
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Holiday" holding 40 entries
    When Anna opens the files page on a desktop screen
    And Anna opens the folder "Holiday" from the table
    And Anna switches the folder view to the grid
    And Anna switches the folder view to the list
    Then the folder contents cross-fade

  Scenario: Switching calendar views cross-fades only the view body
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar agenda on a desktop screen
    And Anna switches the calendar to the month view
    Then the calendar view body cross-fades
    And the calendar header and view tabs do not animate

  Scenario: Next period slides the calendar view body forward
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar week view on a desktop screen
    And Anna moves the calendar to the next period
    Then the calendar view body slides forward

  Scenario: Previous period slides the calendar view body back
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar week view on a desktop screen
    And Anna moves the calendar to the previous period
    Then the calendar view body slides back

  Scenario: Today slides the calendar view body in the direction of today
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar week view on a desktop screen
    And Anna moves the calendar to the previous period
    And Anna chooses Today in the calendar
    Then the calendar view body slides forward

  Scenario: Choosing a day in the week strip slides the view body in the direction of travel
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar day view on a phone screen
    And Anna chooses the next day in the week strip
    Then the calendar view body slides forward

  Scenario: Choosing the same day again does not animate
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar day view on a phone screen
    And Anna chooses the current day in the week strip
    Then the calendar view body does not animate

  Scenario: Choosing a month cell on a phone changes the date without animation
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar month view on a phone screen
    And Anna chooses a day cell in the month grid
    Then the calendar view body does not animate

  Scenario: With reduced motion on, a view switch does not animate
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    When Anna opens the calendar agenda on a desktop screen
    And Anna switches the calendar to the month view
    Then the calendar view body changes at once

  Scenario: A browser without view transitions still switches the Files view
    Given I am signed in as "Anna Kowalska", a regular member
    And the browser does not support view transitions
    And Anna has a personal-drive folder "Holiday" holding 40 entries
    When Anna opens the files page on a desktop screen
    And Anna opens the folder "Holiday" from the table
    And Anna switches the folder view to the grid
    Then the folder is shown as a grid

  Scenario: A browser without view transitions still steps the calendar date
    Given I am signed in as "Anna Kowalska", a regular member
    And the browser does not support view transitions
    When Anna opens the calendar week view on a desktop screen
    And Anna moves the calendar to the next period
    Then the calendar date label shows the next period

  Scenario: The sliding thumb of a segmented control moves to the chosen option
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar agenda on a desktop screen
    And Anna switches the calendar to the month view
    Then the segmented control thumb is under the "Month" option
    And the "Month" option is pressed
