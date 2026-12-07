# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@a11y @module:shell
Feature: Shell loading

  The app frame stays on screen while the family list loads. The page area
  shows a skeleton shaped like the final content, and people are still sent
  to the right page once the list arrives.

  @ui @screen:shell-loading
  Scenario: The shell stays on screen while families load
    Given I am signed in as a regular member
    And the family list is slow to load
    When I open the home page while the family list is loading
    Then the header and navigation are on screen
    And the page area shows a content skeleton
    And no full-screen loader is shown

  Scenario: The content replaces the skeleton without the shell reloading
    Given I am signed in as a regular member
    And the family list is slow to load
    And I open the home page while the family list is loading
    And I remember the header that is on screen
    When the family list finishes loading
    Then my family spaces replace the content skeleton
    And the header is the same one that was on screen while loading

  Scenario: A member without a family is still sent to the first-family page after a slow load
    Given I am signed in as a member without a family
    And the family list is slow to load
    And I open the home page while the family list is loading
    When the family list finishes loading
    Then I am taken to the first-family page

  Scenario: A member with a family opening the first-family address is still sent home after a slow load
    Given I am signed in as a regular member
    And the family list is slow to load
    And I open the first-family page while the family list is loading
    When the family list finishes loading
    Then I am taken to the home page

  @ui @screen:auth-card-loading
  Scenario: The create-account page shows a card skeleton while registration status loads
    Given I am not signed in
    And the registration status is slow to load
    When I open the create-account page while the registration status is loading
    Then the page shows a card skeleton

  Scenario: The create-account form replaces the card skeleton
    Given I am not signed in
    And the registration status is slow to load
    And I open the create-account page while the registration status is loading
    When the registration status finishes loading
    Then I see the create-account form

  Scenario: A signed-out visitor still lands on sign-in
    Given I am not signed in
    When I open a protected page
    Then I am taken to the sign-in page
