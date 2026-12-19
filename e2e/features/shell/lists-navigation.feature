# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @a11y @ui
Feature: Lists navigation

  Lists sits in the navigation between Notes and Files. A signed-in person can
  reach it on a desktop from the sidebar and on a phone from the Apps list.

  @screen:lists-nav-desktop
  Scenario: Lists opens from the navigation on a desktop
    Given I am signed in as "Anna Kowalska", a regular member
    And a 1280 px wide screen
    When I open "Lists" from the navigation
    Then I see the lists page
    And the sidebar marks "Lists" as the current page

  @screen:lists-nav-apps-phone
  Scenario: Lists opens from the Apps list on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    And a 390 px wide screen
    When I tap "Apps" in the bottom navigation
    And I open "Lists" from the Apps list
    Then I see the lists page

  Scenario: The sidebar keeps Lists current while I view a single list
    Given I am signed in as "Anna Kowalska", a regular member
    When I open the list "Groceries" in Lists
    Then the sidebar marks "Lists" as the current page

  Scenario: Signed-out visit to Lists asks me to sign in first
    Given I am not signed in
    When I open the lists page
    Then I am taken to the sign-in page
    And after signing in I land on the lists page
