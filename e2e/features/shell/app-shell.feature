# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@a11y @module:shell
Feature: App shell

  The app frame shows who is signed in and gives access to the places that
  person can use: the family screen and account settings. Admin settings are
  reached from the settings page.

 
  Scenario: Header shows who I am
    Given I am signed in as "Anna Kowalska", a regular member
    Then the header shows my initials
    And the sidebar account shows my name and the badge "Member"


  Scenario: The sidebar account of an admin links to settings
    Given I am signed in as the admin
    Then the sidebar account links to the settings page


  Scenario: The sidebar account of a regular user links to settings
    Given I am signed in as a regular member
    Then the sidebar account links to the settings page

 
  Scenario: Navigation on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 390 px wide screen
    Then the bottom navigation shows "Apps", "Family" and "Settings"

 
 
  Scenario: Apps list opens from the bottom navigation on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 390 px wide screen
    When I tap "Apps" in the bottom navigation
    Then I see the list of apps

 
 
  Scenario: Navigation on a desktop
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 1280 px wide screen
    Then the sidebar shows "Family" and "Settings"
    And the sidebar shows my name and the families I belong to
    And the header shows the title of the page I am on

 
  Scenario: Keyboard use
    Given I am signed in as "Anna Kowalska", a regular member
    When I use only the keyboard
    Then I can reach the navigation and my account link to settings with the keyboard


  Scenario: Sign out from my settings
    Given I am signed in as "Anna Kowalska", a regular member
    When I choose "Sign out" in the user menu
    Then I am signed out
