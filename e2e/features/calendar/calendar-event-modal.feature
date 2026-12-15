# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: New event modal

  A signed-in person creates a calendar event in a modal. The modal opens
  over the calendar, from the desktop sidebar or the phone footer, and it
  can also be opened directly from its own page. Closing the modal
  without saving discards what was entered.

  Scenario: I open the new event modal from the desktop sidebar
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I open the new event modal from the calendar sidebar on a desktop
    Then I see the new event modal over the calendar

  Scenario: I open the new event modal from the phone footer
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I open the new event modal from the calendar footer on a phone
    Then I see the new event modal at phone width

  @wip
  Scenario: I can scroll the new event modal to its end on a phone
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I open the new event modal from the calendar footer on a short phone
    And I scroll the new event modal to its end
    Then the last field of the new event modal is fully visible inside the modal
    And the save action of the new event modal is visible inside the modal

  Scenario: The calendar picker shows the chosen calendar on a phone
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I open the new event modal from the calendar footer on a phone
    And I choose the calendar "Studio" in the new event modal
    Then the calendar picker in the new event modal shows "Studio" at phone width

  Scenario: I close the new event modal without saving and no event is stored
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    And I open the new event modal from the calendar sidebar on a desktop
    When I type "Team lunch" as the event title
    And I close the new event modal without saving
    Then I see the agenda view
    And no event named "Team lunch" is listed

  Scenario: I save an event and see it in the agenda
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I create a timed event named "Studio review" on the calendar "Studio" from the new event modal
    Then I see the saved event "Studio review" in the agenda without a reload

  Scenario: I open the new event page directly and see the modal over the agenda
    Given I am a user with a family named "The Smiths"
    When I open the new event page directly
    Then I see the new event modal over the agenda view

  Scenario: I cannot save an event that ends before it starts
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I try to save an event named "Studio review" that ends before it starts
    Then I see the message "The event must not end before it starts"
    And no event named "Studio review" is listed

  Scenario: I cannot save an event without a title
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I try to save an event without a title
    Then I see the message "Enter an event title."

  Scenario: The new event modal shows a guest field that follows the event's guests
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I open the new event modal from the calendar sidebar on a desktop
    Then I see the guest field in the new event modal
