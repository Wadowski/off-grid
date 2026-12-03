# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:family @ui
Feature: Loading skeletons on the family manager screen

  While the members of a family load, the family manager shows placeholders
  shaped like the member list and the header actions. The heading stays
  visible. When the members arrive, or when they fail to load, the placeholder
  is replaced and the screen offers a way to try again.

  @screen:family-manager-loading
  Scenario: A slow family manager shows member skeletons, then the members
    Given I am a user with a family named "The Smiths"
    And another user with the display name "Sam Smith" joins "The Smiths" as a member
    And the family manager members load slowly
    When I open the family manager for "The Smiths" while the members load
    Then the family manager shows the member skeleton
    When the family members finish loading
    Then I see the members of the family

  Scenario: The family manager heading stays visible while members load
    Given I am a user with a family named "The Smiths"
    And the family manager members load slowly
    When I open the family manager for "The Smiths" while the members load
    Then the family manager heading is visible
    And the family manager shows the member skeleton

  Scenario: Failed members show the error and a retry that shows the skeleton again
    Given I am a user with a family named "The Smiths"
    And another user with the display name "Sam Smith" joins "The Smiths" as a member
    And the family members fail to load once and then load slowly
    When I open the family manager for "The Smiths" while the members load
    Then I see the message "The members could not be loaded. Try again."
    When I choose Try again
    Then the family manager shows the member skeleton
    When the family members finish loading
    Then I see the members of the family

  Scenario: No loading text is left on the family manager while it loads
    Given I am a user with a family named "The Smiths"
    And the family manager members load slowly
    When I open the family manager for "The Smiths" while the members load
    Then I do not see any loading text on the family screens
