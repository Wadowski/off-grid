# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: Mobile calendar views: agenda, day, week and month

  A signed-in person reads her events on a phone as an agenda, a day
  timeline, a week or a month. Each view shows only the events of the
  calendars she can access, in her own time zone.

  @smoke
  Scenario: Anna sees her coming days in the agenda under the week strip
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    And the event "Board review" is in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then I see the week strip from 2026-11-16 to 2026-11-22
    And I see the event "Standup" under 2026-11-18 in the agenda
    And I see the event "Board review" under 2026-11-20 in the agenda

  @wip
  Scenario: Anna opens the calendar and sees the agenda by default
    Given I am a user with a family named "The Smiths"
    When I open the calendar from the navigation at a phone width of 375 pixels
    Then I see the agenda view

  Scenario: Anna picks the day view from the view tabs and sees the events placed by time
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    And I choose the day view in the view tabs
    Then I see the event "Standup" placed between 09:00 and 09:30 on the timeline

  Scenario: Anna sees the view tabs and the calendar filter in the top row without the family name, search or avatar
    Given I am a user with a family named "The Smiths"
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then I see the view tabs
    And I see the calendar filter
    And I do not see the text "The Smiths" on the calendar page
    And I do not see a search button

  Scenario: Anna hides a calendar from the agenda with the calendar filter
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a personal calendar named "Home" with the color "green"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    And the event "Dinner" is in "Home" from 2026-11-18 18:00 to 19:00 in UTC
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    And I untick the calendar "Work" in the calendar filter
    Then I see the event "Dinner" in the agenda
    And I do not see the event "Standup" in the agenda

  Scenario: The New Event action stays fixed at the bottom of the screen
    Given I am a user with a family named "The Smiths"
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then the "New Event" action is fixed at the bottom of the screen

  Scenario: The week grid spans the phone width edge to edge
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the week view for 2026-11-18 at a phone width of 375 pixels
    Then the calendar grid spans the phone width edge to edge

  Scenario: The day timeline spans the phone width edge to edge
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the day view for 2026-11-18 at a phone width of 375 pixels
    Then the calendar grid spans the phone width edge to edge

  Scenario: Anna sees an empty state when no events are coming up
    Given I am a user with a family named "The Smiths"
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then I see the agenda empty state "No upcoming events"
    And I see the text "Use New Event to add one."

  Scenario: Anna hides the only calendar with events and sees the empty state
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    And I untick the calendar "Work" in the calendar filter
    Then I do not see the event "Standup" in the agenda
    And I see the agenda empty state "No upcoming events"

  Scenario: A day with events shows no empty state
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then I see the event "Standup" in the agenda
    And I do not see the agenda empty state

  Scenario: A view that fails to load shows the error text and a retry action
    Given I am a user with a family named "The Smiths"
    And the calendar views service fails for the next request
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then I see the text "We could not load this view."
    And I see a retry action

  @a11y @ui
  Scenario: The mobile views have no serious accessibility violations in light and dark theme
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I check the agenda view and the day timeline for accessibility in light and dark theme
    Then no serious accessibility violations are found

  @ui
  Scenario: The mobile views work at a phone width of 375 pixels without horizontal scroll
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then the page has no horizontal scroll

  Scenario: Anna sees the Monday to Sunday week with her events in their columns at phone width
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Monday review" is in "Work" from 2026-11-16 09:00 to 09:30 in UTC
    And the event "Sunday call" is in "Work" from 2026-11-22 18:00 to 18:30 in UTC
    When I open the week view for 2026-11-18 at a phone width of 375 pixels
    Then I see seven day columns from Monday 2026-11-16 to Sunday 2026-11-22
    And I see the event "Monday review" in the Monday column
    And I see the event "Sunday call" in the Sunday column
    And the page has no horizontal scroll

  Scenario: Anna sees the days of the month and taps a day to see its events in the sheet
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the month view for 2026-11-12 at a phone width of 375 pixels
    And I tap the day 2026-11-18
    Then I see the event "Standup" in the day sheet

  Scenario: Anna opens the calendar management page from the icon next to the calendar heading
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    And I choose "Manage calendars" next to the calendar heading
    Then I see the calendars list with "Work"

  Scenario: Anna keeps the days row at the top of the screen while the day page scrolls
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the day view for 2026-11-18 at a phone width of 375 pixels
    And I scroll the page down
    Then the days row stays right below the app header

  @wip
  Scenario: The week strip keeps its height whether or not the visible week contains today
    Given I am a user with a family named "The Smiths"
    Then the week strip has the same height for today and for 2026-11-18 at a phone width of 375 pixels

  Scenario: Anna sees no date heading above the timeline on the phone
    Given I am a user with a family named "The Smiths"
    When I open the day view for 2026-11-18 at a phone width of 375 pixels
    Then I do not see the text "Wednesday, November 18" on the calendar page
