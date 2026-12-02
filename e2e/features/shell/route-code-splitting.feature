# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @a11y @ui
Feature: Route code loading

  Each area of the app loads its code when it is first opened. While the code
  loads, the page shows a skeleton inside the app shell, so the navigation stays
  in place. Moving the pointer over or focusing a link starts loading the code
  of the area it leads to. When that code cannot load, the page shows an error
  with a retry.

  @wip
  Scenario: Opening an area shows a skeleton while its code loads
    Given I am signed in as "Anna Kowalska", a regular member
    And the code of the calendar area loads slowly
    When Anna opens the calendar agenda on a desktop screen
    Then a page skeleton is shown inside the app shell
    And the app navigation is still visible
    When the code of the calendar area has loaded
    Then the calendar agenda heading is shown

  @wip
  Scenario: Hovering a link loads the code of its area before the click
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna hovers the link to the files area on a desktop screen
    Then the code of the files area has been requested

  @wip
  Scenario: Focusing a link with the keyboard loads the code of its area
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna moves keyboard focus to the link to the files area on a desktop screen
    Then the code of the files area has been requested

  @wip
  Scenario: An area whose code fails to load can be retried
    Given I am signed in as "Anna Kowalska", a regular member
    And the next code load of the calendar area fails
    When Anna opens the calendar agenda on a desktop screen
    Then an error says the page could not be loaded
    When Anna chooses to try again
    Then the calendar agenda heading is shown

  @wip
  Scenario: Focus moves to the heading of an area after its code loads
    Given I am signed in as "Anna Kowalska", a regular member
    And the code of the calendar area loads slowly
    When Anna opens the calendar agenda on a desktop screen
    And the code of the calendar area has loaded
    Then the focus is on the heading of the calendar agenda
