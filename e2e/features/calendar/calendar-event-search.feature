# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar
Feature: Searching the events I can see by title

  A person lists the events they can see, from a start date on, and narrows the
  list by a piece of the title. The list never holds an event that the person
  may not see, such as the private event of another family member.

  Scenario: I find my events by a piece of the title
    Given Anna is signed in
    And Anna has a personal calendar named "Work"
    And Anna has an event "Dentist visit" in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    And Anna has an event "Team lunch" in "Work" from 2026-11-21 12:00 to 13:00 in UTC
    When Anna searches her events for "DENT" starting on 2026-11-01
    Then Anna finds the events "Dentist visit"

  Scenario: I do not find another person's private event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal calendar named "Work"
    And Anna has an event "Private review" in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    When Ben searches his events for "Private" starting on 2026-11-01
    Then Ben finds no events

  Scenario: I do not find an event that ended before the start date
    Given Anna is signed in
    And Anna has a personal calendar named "Work"
    And Anna has an event "Old meeting" in "Work" from 2026-10-10 10:00 to 11:00 in UTC
    When Anna searches her events for "" starting on 2026-11-01
    Then Anna finds no events

  Scenario: I find nothing when no title matches
    Given Anna is signed in
    And Anna has a personal calendar named "Work"
    And Anna has an event "Dentist visit" in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    When Anna searches her events for "zzz" starting on 2026-11-01
    Then Anna finds no events
