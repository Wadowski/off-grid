# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: Desktop calendar sidebar and agenda

  On a desktop screen a signed-in person sees her calendars in a sidebar
  beside the agenda. She shows or hides a calendar with its checkbox, and
  the agenda follows at once. The sidebar never changes the view or the
  selected date.

  @smoke
  Scenario: Anna sees each of her calendars in the sidebar with a show checkbox
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a personal calendar named "Home" with the color "green"
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see "Work" in the calendar sidebar with a checked show checkbox
    And I see "Home" in the calendar sidebar with a checked show checkbox

  Scenario: Anna hides a calendar from the sidebar and its events leave the agenda without a page change
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a personal calendar named "Home" with the color "green"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    And the event "Dinner" is in "Home" from 2026-11-18 18:00 to 19:00 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I hide the calendar "Work" in the calendar sidebar
    Then I do not see the event "Standup" in the agenda
    And I see the event "Dinner" in the agenda
    And the agenda still shows the day 2026-11-18

  Scenario: Anna shows a hidden calendar again and its events return
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I hide the calendar "Work" in the calendar sidebar
    And I show the calendar "Work" in the calendar sidebar
    Then I see the event "Standup" in the agenda
    And the calendar "Work" is checked in the calendar sidebar

  Scenario: A hidden calendar stays hidden when Anna switches to the week view
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I hide the calendar "Work" in the calendar sidebar
    And I choose the week view in the view tabs
    Then the calendar "Work" is unchecked in the calendar sidebar
    And I do not see the event "Standup" in the week grid

  Scenario: A hidden calendar stays hidden after Anna reloads the page
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I hide the calendar "Work" in the calendar sidebar
    And I reload the page
    Then the calendar "Work" is unchecked in the calendar sidebar
    And I do not see the event "Standup" in the agenda

  Scenario: Moving to the next and previous week keeps the agenda view and the hidden calendars
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a personal calendar named "Home" with the color "green"
    And the event "Standup" is in "Work" from 2026-11-25 09:00 to 09:30 in UTC
    And the event "Dinner" is in "Home" from 2026-11-25 18:00 to 19:00 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I hide the calendar "Work" in the calendar sidebar
    And I move to the next week in the agenda
    Then the agenda shows the day 2026-11-25
    And I see the event "Dinner" in the agenda
    And I do not see the event "Standup" in the agenda
    When I move to the previous week in the agenda
    Then the agenda shows the day 2026-11-18
    And the calendar "Work" is unchecked in the calendar sidebar

  Scenario: Showing or hiding a calendar does not change the selected date or the view
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I hide the calendar "Work" in the calendar sidebar
    And I show the calendar "Work" in the calendar sidebar
    Then the agenda still shows the day 2026-11-18
    And I see the agenda view

  Scenario: Anna opens the calendar management page from the sidebar
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I choose "Manage" in the calendar sidebar
    Then I see the calendars list with "Work"

  Scenario: Anna selects a day in the mini month and the agenda moves to that day
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Board review" is in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    And I select 2026-11-20 in the mini month
    Then the agenda shows the day 2026-11-20
    And I see the event "Board review" in the agenda

  @ui
  Scenario: The desktop calendar layout has no horizontal scroll at 1280 pixels and at 375 pixels
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    Then the page has no horizontal scroll
    When I open the agenda view for 2026-11-18 at a phone width of 375 pixels
    Then the page has no horizontal scroll

  @a11y @ui
  Scenario: The desktop calendar sidebar and agenda have no serious accessibility violations in light and dark theme
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme

  Scenario: Anna still sees every calendar when the browser blocks saved preferences
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a personal calendar named "Home" with the color "green"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    And the browser blocks saved preferences
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    Then the calendar "Work" is checked in the calendar sidebar
    And the calendar "Home" is checked in the calendar sidebar
    And I see the event "Standup" in the agenda

  Scenario: Anna sees the Monday to Sunday week beside her calendar sidebar at desktop width
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see "Work" in the calendar sidebar with a checked show checkbox
    And I see seven day columns from Monday 2026-11-16 to Sunday 2026-11-22

  Scenario: Anna sees a multi-day timed event in every day column it spans in the desktop week view
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Offsite" is in "Work" from 2026-11-17 09:00 to 2026-11-19 17:00 in UTC
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the event "Offsite" in the week column for 2026-11-17
    And I see the event "Offsite" in the week column for 2026-11-18
    And I see the event "Offsite" in the week column for 2026-11-19
    And I do not see the event "Offsite" in the week column for 2026-11-16
    And I do not see the event "Offsite" in the week column for 2026-11-20

  Scenario: Anna sees a multi-day all-day event as one bar across the days it spans in the desktop week view
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the all-day event "Cabin trip" is in "Work" from 2026-11-17 to 2026-11-19 in UTC
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see one all-day bar "Cabin trip" across the week columns from 2026-11-17 to 2026-11-19

  Scenario: Anna sees the time range of a timed event on its card in the desktop week view
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 2026-11-18 09:30 in UTC
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the time range "09:00 – 09:30" on the week event "Standup"

  @a11y @ui
  Scenario: The desktop week view has no serious accessibility violations in light and dark theme
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then the page has no serious accessibility violations in the light theme
    And the page has no serious accessibility violations in the dark theme

  @ui
  Scenario: The desktop week view has no horizontal scroll at 1280 pixels
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then the page has no horizontal scroll

  @ui
  Scenario: The desktop week view has no horizontal scroll at 375 pixels
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the week view for 2026-11-18 at a phone width of 375 pixels
    Then the page has no horizontal scroll

  @ui
  Scenario: The desktop week grid reaches the bottom of the window
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then the week grid fills the window down to the bottom

  @ui
  Scenario: The desktop week view does not scroll the page vertically with an all-day event
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the all-day event "Cabin trip" is in "Work" from 2026-11-17 to 2026-11-19 in UTC
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then the page does not scroll vertically

  @ui
  Scenario: The all-day bar and the day headers stay visible while the desktop week grid is scrolled
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the all-day event "Cabin trip" is in "Work" from 2026-11-17 to 2026-11-19 in UTC
    And the event "Late shift" is in "Work" from 2026-11-18 20:00 to 21:00 in UTC
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    And I scroll the week grid to the end
    Then I still see the all-day bar "Cabin trip" and the day headers

  @ui
  Scenario: The desktop week grid shows every hour of the day, from 00:00 to 23:00
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the week hour labels "00:00" and "23:00"

  @ui
  Scenario: The desktop week grid opens scrolled to 08:00, not to midnight
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then the week grid is scrolled past midnight with the "08:00" label in view

  @ui
  Scenario: The desktop week grid opens at an event that starts before 08:00
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Early start" is in "Work" from 2026-11-18 05:30 to 06:00 in UTC
    When I open the week view for 2026-11-18 at a desktop width of 1280 pixels
    Then the event "Early start" is in view in the week grid

  Scenario: Anna sees the empty state when no events are coming up at desktop width
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the agenda empty state "No upcoming events"
    And I see the text "Use New Event to add one."

  Scenario: Anna sees the coming days in the agenda, grouped by day
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    And the event "Board review" is in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    And the event "Kickoff" is in "Work" from 2026-11-16 10:00 to 11:00 in UTC
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    Then I do not see the event "Kickoff" in the agenda
    And I see the event "Standup" under 2026-11-18 in the agenda
    And I see the event "Board review" under 2026-11-20 in the agenda

  Scenario: The desktop calendar offers New event once, in the sidebar
    Given I am a user with a family named "The Smiths"
    When I open the agenda view for 2026-11-18 at a desktop width of 1280 pixels
    Then the calendar sidebar offers "New event"
    And there is no floating New Event action
