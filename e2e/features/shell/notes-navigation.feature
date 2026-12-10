# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @a11y @ui
Feature: Notes navigation

  Notes sits in the navigation next to Files and Calendar. A signed-in person can
  reach it on a desktop from the sidebar and on a phone from the Apps list.

  @wip @screen:notes-nav-desktop
  Scenario: Notes opens from the navigation on a desktop
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 1280 px wide screen
    When I open "Notes" from the navigation
    Then I see the notes page
    And the sidebar marks "Notes" as the current page

  @wip @screen:notes-nav-apps-phone
  Scenario: Notes opens from the Apps list on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 390 px wide screen
    When I tap "Apps" in the bottom navigation
    And I open "Notes" from the Apps list
    Then the Folders screen is shown

  @wip
  Scenario: The sidebar keeps Notes current inside a folder
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with a note "Soup"
    When Anna opens the note "Soup" in the folder "Recipes" on a desktop screen
    Then the sidebar marks "Notes" as the current page

  @wip
  Scenario: Signed-out visit to Notes asks me to sign in first
    Given I am not signed in
    When I open the notes page
    Then I am taken to the sign-in page
    And after signing in I land on the notes page
