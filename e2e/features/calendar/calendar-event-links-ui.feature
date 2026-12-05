# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: Linked items in the event details

  The event details show the files, folders and calendar events linked to the
  event, on the desktop modal and on the phone-width details page. A linked
  file is listed only while the person can see it, and opening it leads to the
  file details.

  Scenario: I see a linked file in the linked items of an event on the desktop
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees the linked items section listing the file "Plan.pdf"

  Scenario: The linked items section shows on the phone-width details page
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a phone
    Then Anna sees the linked items section at phone width without horizontal scroll

  Scenario: An event without links says that no linked items exist yet
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees "No linked items yet" in the linked items section

  Scenario: A linked file and a linked event are listed in two groups
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has an event "Checkup" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    And Anna has linked the event "Checkup" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees the file "Plan.pdf" under "File" and the event "Checkup" under "Event"

  Scenario: I open a linked file from the event and land on its file details
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    And Anna opens the linked item "Plan.pdf" in the linked items section
    Then Anna sees the file details of "Plan.pdf"

  Scenario: A trashed linked file disappears from the linked items of the event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    And Anna has moved the file "Plan.pdf" to the trash
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees "No linked items yet" in the linked items section

  Scenario: A family member does not see a linked file from a personal drive
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Private.pdf" in her personal drive
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Private.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    And Anna signs out in the browser
    And Ben is signed in
    When Ben opens the event "Dentist" in the details on a desktop
    Then Ben sees the linked items section without the file "Private.pdf"

  Scenario: A family member sees a linked file from the family drive
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Shared.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Shared.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    And Anna signs out in the browser
    And Ben is signed in
    When Ben opens the event "Dentist" in the details on a desktop
    Then Ben sees the linked items section listing the file "Shared.pdf"
