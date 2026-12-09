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

  @wip
  Scenario: I find a past event when I search in search order
    Given Carol is signed in
    And Carol has a personal calendar named "Work"
    And Carol has an event "Old meeting" in "Work" from 2026-10-10 10:00 to 11:00 in UTC
    When Carol searches her events for "Old" starting on 2026-11-01 in search order
    Then Carol finds the events "Old meeting"

  @wip
  Scenario: Upcoming events come before past events in search order
    Given Carol is signed in
    And Carol has a personal calendar named "Work"
    And Carol has an event "Team lunch" in "Work" from 2026-10-10 12:00 to 13:00 in UTC
    And Carol has an event "Team lunch review" in "Work" from 2026-11-20 12:00 to 13:00 in UTC
    When Carol searches her events for "Team lunch" starting on 2026-11-01 in search order
    Then Carol finds the events "Team lunch review, Team lunch"

  @wip
  Scenario: Past events are listed newest first in search order
    Given Carol is signed in
    And Carol has a personal calendar named "Work"
    And Carol has an event "Standup 1" in "Work" from 2026-09-01 09:00 to 09:15 in UTC
    And Carol has an event "Standup 2" in "Work" from 2026-10-01 09:00 to 09:15 in UTC
    And Carol has an event "Standup 3" in "Work" from 2026-10-15 09:00 to 09:15 in UTC
    When Carol searches her events for "Standup" starting on 2026-11-01 in search order
    Then Carol finds the events "Standup 3, Standup 2, Standup 1"

  @wip
  Scenario: I do not find a past event when no title matches in search order
    Given Carol is signed in
    And Carol has a personal calendar named "Work"
    And Carol has an event "Old meeting" in "Work" from 2026-10-10 10:00 to 11:00 in UTC
    When Carol searches her events for "zzz" starting on 2026-11-01 in search order
    Then Carol finds no events

  @wip
  Scenario: I do not find another person's private past event in search order
    Given Carol is signed in
    And Carol and Ben are both members of the family "Home"
    And Carol has a personal calendar named "Work"
    And Carol has an event "Private review" in "Work" from 2026-10-20 10:00 to 11:00 in UTC
    When Ben searches his events for "Private" starting on 2026-11-01 in search order
    Then Ben finds no events

  @wip
  Scenario: A guest finds a past event shared with her in search order
    Given Carol is signed in
    And Carol and Ben are both members of the family "Home"
    And Carol has a personal calendar named "Work"
    And Carol has an event "Review" in "Work" from 2026-10-20 10:00 to 11:00 in UTC
    And Carol has invited Ben to the event "Review"
    When Ben searches his events for "Review" starting on 2026-11-01 in search order
    Then Ben finds the events "Review"
