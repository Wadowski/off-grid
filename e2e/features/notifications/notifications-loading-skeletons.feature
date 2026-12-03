# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notifications @ui
Feature: Loading skeletons for notifications

  While the inbox loads with no notices, the notifications page, the popover and
  the modal show placeholder rows shaped like the notice cards. The placeholder
  takes the place of the notices without moving the layout, and no loading text
  is shown. When the inbox fails to load, the error and its retry stay as they are.

  @wip @screen:notifications-page-loading
  Scenario: A slow notifications page shows row skeletons, then the notices
    Given Anna is signed in
    And Anna belongs to a family of her own
    And she has 3 unread inbox items
    And the notifications inbox loads slowly
    When Anna opens the notifications page on a desktop screen while the inbox loads
    Then the notifications page shows the notification row skeleton
    When the notifications inbox finishes loading
    Then the notifications page on a desktop lists her 3 notices

  @wip
  Scenario: The notification row skeleton has the same height as a notice card
    Given Anna is signed in
    And Anna belongs to a family of her own
    And she has 3 unread inbox items
    And the notifications inbox loads slowly
    When Anna opens the notifications page on a desktop screen while the inbox loads
    And the notification row skeleton height is recorded
    When the notifications inbox finishes loading
    Then the first notice card is as tall as the recorded notification row skeleton

  @wip @screen:notifications-popover-loading
  Scenario: A slow notifications popover shows row skeletons, then the notices
    Given Anna is signed in
    And Anna belongs to a family of her own
    And she has 3 unread inbox items
    And the notifications inbox loads slowly
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover shows the notification row skeleton
    When the notifications inbox finishes loading
    Then the notifications popover lists her 3 latest notices

  @wip @screen:notifications-modal-loading
  Scenario: A slow notifications modal shows row skeletons, then the notices
    Given Anna is signed in
    And Anna belongs to a family of her own
    And she has 3 unread inbox items
    And the notifications inbox loads slowly
    When Anna opens the notifications modal from the bell on a phone
    Then the notifications modal shows the notification row skeleton
    When the notifications inbox finishes loading
    Then the notifications modal lists her 3 latest notices

  @wip
  Scenario: No loading text is shown on the notification surfaces while the inbox loads
    Given Anna is signed in
    And Anna belongs to a family of her own
    And she has 3 unread inbox items
    And the notifications inbox loads slowly
    When Anna opens the notifications page on a desktop screen while the inbox loads
    Then I do not see any loading text on the notification surfaces

  @wip
  Scenario: A failed inbox shows the error and a retry that shows the skeleton again
    Given Anna is signed in
    And Anna belongs to a family of her own
    And she has 3 unread inbox items
    And the notifications inbox fails to load once and then loads slowly
    When Anna opens the notifications page on a desktop screen while the inbox loads
    Then the notifications page shows the notifications error with a retry
    When Anna chooses to try loading the notifications again
    Then the notifications page shows the notification row skeleton
    When the notifications inbox finishes loading
    Then the notifications page on a desktop lists her 3 notices

  @wip
  Scenario: An empty inbox shows the caught-up message after loading
    Given Anna is signed in
    And Anna belongs to a family of her own
    When Anna opens the notifications page on a desktop screen
    Then the notifications page tells her she is all caught up
