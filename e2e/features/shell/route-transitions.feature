# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@wip @module:shell @a11y @ui
Feature: Route transitions, scroll and focus

  Moving between pages of the same kind fades the page. Opening a folder or a
  file slides the new page in from the right, and going back slides it in from
  the left. Going back in the browser restores the scroll position, a new page
  starts at the top, and focus moves to the heading of each new page. With
  reduced motion on, no page change animates.

  Scenario: Switching calendar views fades the page
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar agenda on a desktop screen
    And Anna switches the calendar to the month view
    Then the page change fades

  Scenario: Opening a folder slides the page in from the right
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a family drive with a folder named "Holiday"
    When Anna opens the files page on a desktop screen
    And Anna opens the folder "Holiday"
    Then the page change slides forward

  Scenario: The back link slides the page in from the left
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a family drive with a folder named "Holiday"
    When Anna opens the files page on a desktop screen
    And Anna opens the folder "Holiday"
    And Anna follows the back link
    Then the page change slides back

  Scenario: With reduced motion on, a page change does not animate
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    When Anna opens the calendar agenda on a desktop screen
    And Anna switches the calendar to the month view
    Then the page change does not animate

  Scenario: A browser without view transitions still changes pages
    Given I am signed in as "Anna Kowalska", a regular member
    And the browser does not support view transitions
    When Anna opens the calendar agenda on a desktop screen
    And Anna switches the calendar to the month view
    Then the calendar month view is shown

  Scenario: Browser back restores the scroll position of the earlier page
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a family drive with a folder named "Holiday"
    When Anna opens the files page on a desktop screen
    And Anna scrolls the files list down
    And Anna opens the folder "Holiday"
    And Anna goes back in the browser
    Then the files list is scrolled to where Anna left it

  Scenario: A new page starts at the top
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a family drive with a folder named "Holiday"
    When Anna opens the files page on a desktop screen
    And Anna scrolls the files list down
    And Anna opens the folder "Holiday"
    Then the page is scrolled to the top

  Scenario: Focus moves to the heading of a newly opened page
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the calendar agenda on a desktop screen
    And Anna switches the calendar to the month view
    Then the focus is on the heading of the calendar month view

  Scenario: Focus moves to the main area of a page without a heading
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notifications page on a desktop screen
    Then the focus is on the main area of the page
