# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: Desktop calendar month view

  A signed-in person reads her month on a desktop screen as a grid of
  days. Each day lists its events, including multi-day events on every
  day they span. The view shows only the events of the calendars she can
  access, in her own time zone.

  Scenario: Anna opens the desktop month view and sees every day of the month with her events
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the days of November 2026 in the month grid
    And I see the event "Standup" on 2026-11-18 in the month grid

  Scenario: A multi-day event appears on each day it spans inside the month
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Retreat" is in "Work" from 2026-11-10 all day to 2026-11-12 all day in UTC
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the event "Retreat" on 2026-11-10
    And I see the event "Retreat" on 2026-11-11
    And I see the event "Retreat" on 2026-11-12
    And I do not see the event "Retreat" on 2026-11-13

  Scenario: A multi-day event that started before the month appears only on the days of the month it covers
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Lodge" is in "Work" from 2026-10-30 all day to 2026-11-02 all day in UTC
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the event "Lodge" on 2026-11-01
    And I see the event "Lodge" on 2026-11-02
    And I do not see the event "Lodge" on 2026-11-03

  Scenario: A day with more events than fit shows the number of further events and opens that day
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the events "Call 1", "Call 2", "Call 3" and "Call 4" are in "Work" on 2026-11-18
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels
    Then I see the text "+2 more events" on 2026-11-18
    When I choose "+2 more events" on 2026-11-18
    Then I see the day view for 2026-11-18

  Scenario: Each event chip is named by its title and start time
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels
    Then the event "Standup" in the month grid is named "Standup, 09:00 AM"

  Scenario: The desktop month grid shows from 768 pixels and the mobile month grid below it
    Given I am a user with a family named "The Smiths"
    When I open the month view for 2026-11-18 at a width of 768 pixels
    Then I see the desktop month grid
    When I open the month view for 2026-11-18 at a width of 767 pixels
    Then I see the mobile month grid

  Scenario: The desktop month view has no horizontal scroll at 1280 pixels
    Given I am a user with a family named "The Smiths"
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels
    Then the page does not scroll horizontally

  @wip
  Scenario: Today's day cell has the same box as the other days of the month
    Given I am a user with a family named "The Smiths"
    When I open the month view for today at a desktop width of 1280 pixels
    Then the today marker on today is inside its day cell
    And the day cell of today is as wide as the day cell of the next day

  @wip
  Scenario: Event chips and the event dot stay inside their day cell, for short and long titles
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Yytt" is in "Work" on the day before today
    And the event "Quarterly planning with every partner team" is in "Work" today
    When I open the month view for today at a desktop width of 1280 pixels
    Then the event "Yytt" is inside its day cell on the day before today
    And the event "Quarterly planning with every partner team" is inside its day cell on today
    And the event dot on today is inside its day cell and level with the day number
    When I open the month view for today at a width of 768 pixels
    Then the event "Yytt" is inside its day cell on the day before today
    And the event "Quarterly planning with every partner team" is inside its day cell on today

  @a11y
  Scenario: The desktop month view has no serious accessibility violations in the light and dark theme
    Given I am a user with a family named "The Smiths"
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels in the light theme
    Then the page has no serious accessibility violations
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels in the dark theme
    Then the page has no serious accessibility violations

  Scenario: Anna reaches a day with the keyboard and opens it with Enter
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    When I open the month view for 2026-11-18 at a desktop width of 1280 pixels
    And I move the focus with the Tab key to the day 2026-11-18
    And I press Enter
    Then I see the day view for 2026-11-18
