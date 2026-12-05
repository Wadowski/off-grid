# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui @motion
Feature: Bottom sheets on a phone

  On a phone, the dialogs for a new event, delete confirmations and
  notifications rise from the bottom edge as sheets with a
  drag handle. A person closes a sheet by dragging it down, by Escape, or with
  its close control. On a wider screen the same dialogs stay centred.

  Scenario: The delete confirmation opens as a bottom sheet on a phone
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    And I have a timed event named "Studio review" on the calendar "Studio"
    When I open the delete confirmation for the event "Studio review" on a phone
    Then the open dialog is a bottom sheet with a drag handle

  Scenario: The notifications modal opens as a bottom sheet on a phone
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna signs in on a phone
    When Anna opens the notifications modal from the bell on a phone
    Then the open dialog is a bottom sheet with a drag handle

  Scenario: The new event modal opens as a bottom sheet on a phone
    Given I am a user with a family named "The Smiths"
    And I have a personal calendar named "Studio" with the color "teal"
    When I open the new event modal from the calendar footer on a phone
    Then the open dialog is a bottom sheet with a drag handle

  Scenario: Dragging a sheet down past the threshold closes it and returns focus
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna signs in on a phone
    When Anna opens the notifications modal from the bell on a phone
    And Anna drags the sheet down past the threshold
    Then the notifications modal is closed
    And the focus is back on the notifications bell

  Scenario: A short drag snaps the sheet back and keeps it open
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna signs in on a phone
    When Anna opens the notifications modal from the bell on a phone
    And Anna drags the sheet down a short distance
    Then the notifications modal is open
    And the sheet is back in its open position

  Scenario: Escape and the close control still close a bottom sheet
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna signs in on a phone
    When Anna opens the notifications modal from the bell on a phone
    And Anna dismisses the notifications modal with the Escape key
    Then the notifications modal is closed
    When Anna opens the notifications modal from the bell on a phone
    And Anna closes the notifications modal with its close button
    Then the notifications modal is closed

  Scenario: With reduced motion on, a bottom sheet opens without a slide and still closes
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has turned on reduced motion
    And Anna signs in on a phone
    When Anna opens the notifications modal from the bell on a phone
    Then the open dialog does not slide
    When Anna dismisses the notifications modal with the Escape key
    Then the notifications modal is closed

  Scenario: A dialog on a desktop screen is not a bottom sheet
    Given Anna is signed in
    And Anna belongs to a family of her own
    When Anna opens the notifications from the bell on a desktop
    Then the open dialog has no drag handle
