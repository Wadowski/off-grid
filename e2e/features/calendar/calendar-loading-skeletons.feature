# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: Loading skeletons on the calendar screens

  While the calendar loads, each screen shows a placeholder shaped like the
  content that will appear. The header, the view tabs, the date navigator and
  the New event action stay usable while the content loads. When the content
  arrives, the placeholder is replaced without the page moving.

  @screen:calendar-agenda-loading
  Scenario: A slow agenda shows a skeleton and then the events
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the event "Standup" is in "Work" from 2026-11-18 09:00 to 09:30 in UTC
    And the calendar views load slowly
    When I open the agenda view for 2026-11-18 on a phone
    Then the agenda view shows a loading skeleton
    When the calendar views finish loading
    Then I see the event "Standup" in the agenda for 2026-11-18

  Scenario Outline: A slow <view> view on a <width> shows a loading skeleton
    Given I am a user with a family named "The Smiths"
    And the calendar views load slowly
    When I open the <view> view for 2026-11-18 on a <width>
    Then the <view> view shows a loading skeleton

    Examples:
      | view  | width   |
      | day   | phone   |
      | week  | phone   |
      | month | phone   |
      | week  | desktop |
      | month | desktop |

  Scenario: The view tabs stay usable while the agenda loads
    Given I am a user with a family named "The Smiths"
    And the calendar views load slowly
    When I open the agenda view for 2026-11-18 on a phone
    Then the agenda view shows a loading skeleton
    And I see the view tabs
    When I choose the week view in the view tabs
    Then the week view shows a loading skeleton

  Scenario: The date navigator stays usable while the events load
    Given I am a user with a family named "The Smiths"
    And the calendar views load slowly
    When I open the week view for 2026-11-18 on a phone
    Then the week view shows a loading skeleton
    When I choose the next period in the date navigator
    Then the week view shows a loading skeleton

  @wip
  Scenario: Stepping to another day keeps the timeline visible while the day loads
    Given I am a user with a family named "The Smiths"
    When I open the day view for 2026-11-18 on a desktop
    Then the day timeline is shown
    When the calendar views load slowly
    And I choose the next period in the date navigator
    Then the day timeline is shown
    And the day view shows no loading skeleton

  Scenario: The New event action stays usable while the events load
    Given I am a user with a family named "The Smiths"
    And the calendar views load slowly
    When I open the agenda view for 2026-11-18 on a phone
    Then the agenda view shows a loading skeleton
    When I choose New Event
    Then I see the new event modal on a phone

  @a11y
  Scenario: The loading state of the calendar views has no serious accessibility violations
    Given I am a user with a family named "The Smiths"
    And the calendar views load slowly
    When I open the week view for 2026-11-18 on a phone
    Then the week view shows a loading skeleton
    And the page has no serious accessibility violations in the light theme

  Scenario: The week grid keeps its size when the events arrive
    Given I am a user with a family named "The Smiths"
    And the calendar views load slowly
    When I open the week view for 2026-11-18 on a phone
    Then the week view shows a loading skeleton
    When I record the height of the calendar area
    And the calendar views finish loading
    Then the calendar area keeps the recorded height

  @screen:calendar-calendars-loading
  Scenario: A slow calendars list shows a list skeleton and then the calendars
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And the calendar list loads slowly
    When I open the calendars list on a phone
    Then the calendars list shows a loading skeleton
    When the calendar list finishes loading
    Then I see the calendars list with "Work"

  Scenario: The calendars heading and New calendar action stay usable while the list loads
    Given I am a user with a family named "The Smiths"
    And the calendar list loads slowly
    When I open the calendars list on a phone
    Then the calendars list shows a loading skeleton
    And I see the New calendar action

  @screen:calendar-event-details-loading
  Scenario: A slow event shows the details skeleton in the dialog and then the event
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a timed event named "Standup" on the calendar "Work"
    And the event details load slowly
    When I open the event "Standup" from the agenda on a desktop
    Then the event details show a loading skeleton
    When the event details finish loading
    Then I see the details of the event "Standup"

  Scenario: The event details close action stays usable while the event loads
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a timed event named "Standup" on the calendar "Work"
    And the event details load slowly
    When I open the event "Standup" from the agenda on a desktop
    Then the event details show a loading skeleton
    When I close the event details
    Then I do not see the event details

  Scenario: The event details page shows a skeleton at phone width and then the event
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a timed event named "Standup" on the calendar "Work"
    And the event details load slowly
    When I open the event "Standup" from the agenda on a phone
    Then the event details page shows a loading skeleton
    When the event details finish loading
    Then I see the details of the event "Standup"

  @screen:calendar-guests-loading
  Scenario: The guests section shows a skeleton while the guests load and then lists them
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Work" with the color "blue"
    And I have a timed event named "Standup" on the calendar "Work"
    And Ben joins the family "The Smiths" as a guest
    And Ben is invited as a guest to a timed event named "Standup" on the calendar "Work"
    And the event guests load slowly
    When I open the event "Standup" from the agenda on a desktop
    Then the guests section shows a loading skeleton
    When the event guests finish loading
    Then the guests section has no loading skeleton
    And I see the guests section listing Ben

  Scenario: The guest candidates in the new event form show a skeleton while they load
    Given I am a user with a family named "The Smiths"
    And Ben joins the family "The Smiths" as a guest
    And I have a personal calendar named "Studio" with the color "teal"
    And the guest candidates load slowly
    When I open the new event modal from the calendar sidebar on a desktop
    Then the guest field shows a loading skeleton for the candidates
    When the guest candidates finish loading
    Then the guest field offers the candidates
