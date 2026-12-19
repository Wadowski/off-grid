# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @a11y @ui
Feature: Route code loading

  Each area of the app loads its code when it is first opened. While the code
  loads, the page shows a skeleton inside the app shell, so the navigation stays
  in place. Moving the pointer over or focusing a link starts loading the code
  of the area it leads to. When that code cannot load, the page shows an error
  with a retry.

  Scenario: Opening an area shows a skeleton while its code loads
    Given I am signed in as "Anna Kowalska", a regular member
    And the code of the calendar area loads slowly
    When Anna opens the calendar agenda on a desktop screen
    Then a page skeleton is shown inside the app shell
    And the app navigation is still visible
    When the code of the calendar area has loaded
    Then the calendar agenda heading is shown

  Scenario: Hovering a link loads the code of its area before the click
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna hovers the link to the files area on a desktop screen
    Then the code of the files area has been requested

  @wip
  Scenario: Hovering the Notes link loads the code of the notes area before the click
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna hovers the link to the notes area on a desktop screen
    Then the code of the notes area has been requested

  Scenario: Focusing a link with the keyboard loads the code of its area
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna moves keyboard focus to the link to the files area on a desktop screen
    Then the code of the files area has been requested

  @wip
  Scenario: Focusing the Notes link with the keyboard loads the code of the notes area
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna moves keyboard focus to the link to the notes area on a desktop screen
    Then the code of the notes area has been requested

  @wip
  Scenario: Hovering the Lists link loads the code of the lists area before the click
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna hovers the link to the lists area on a desktop screen
    Then the code of the lists area has been requested

  @wip
  Scenario: Focusing the Lists link with the keyboard loads the code of the lists area
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna moves keyboard focus to the link to the lists area on a desktop screen
    Then the code of the lists area has been requested

  Scenario: An area whose code fails to load can be retried
    Given I am signed in as "Anna Kowalska", a regular member
    And the next code load of the calendar area fails
    When Anna opens the calendar agenda on a desktop screen
    Then an error says the page could not be loaded
    When Anna chooses to try again
    Then the calendar agenda heading is shown
