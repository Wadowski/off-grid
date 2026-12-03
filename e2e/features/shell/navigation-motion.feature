# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui
Feature: Animated navigation

  The active destination in the sidebar and the phone bottom bar is marked by a
  single indicator that slides to the new destination when the page changes. Hovering
  and pressing a destination changes its colour and press feedback briefly. The
  notification bell badge fades in when its count changes. With reduced motion on,
  the indicator jumps to the new destination with no slide.

  @wip
  Scenario: The sidebar indicator slides to the destination I open
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 1280 px wide screen
    Then the sidebar marks "Family" as the active destination
    When Anna opens "Files" from the sidebar
    Then the sidebar marks "Files" as the active destination
    And the active indicator slides to the new destination

  @wip
  Scenario: No sidebar destination is marked on the Settings page
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 1280 px wide screen
    When Anna opens the settings page from the sidebar
    Then no sidebar destination is marked as the active destination
    And the active indicator is hidden
    When Anna opens "Family" from the sidebar
    Then the sidebar marks "Family" as the active destination

  @wip
  Scenario: The phone bottom bar indicator slides to the tab I tap
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 390 px wide screen
    When I tap "Settings" in the bottom navigation
    Then the bottom navigation marks "Settings" as the active destination
    And the active indicator slides to the new destination

  @wip
  Scenario: With reduced motion on, the indicator jumps to the new destination
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 1280 px wide screen
    Given Anna has turned on reduced motion
    When Anna opens "Files" from the sidebar
    Then the sidebar marks "Files" as the active destination
    And the active indicator jumps to the new destination

  @wip
  Scenario: Hovering a sidebar destination changes its colour with a short transition
    Given I am signed in as "Anna Kowalska", a regular member
    Given a 1280 px wide screen
    When Anna hovers "Files" in the sidebar
    Then the sidebar destination "Files" changes its colour with a short transition

  @wip
  Scenario: The bell badge fades in when the unread count changes
    Given Anna belongs to a family of her own
    And she has no unread inbox items
    And she has the app open
    When a new notice arrives for Anna
    Then the bell shows 1 unread without reloading the page
    And the bell badge fades in
