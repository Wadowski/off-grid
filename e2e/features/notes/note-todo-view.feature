# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: a to-do is a flag on any note with an optional end date (ADR 0063,
# extends ADR 0053 section 3). Checklist items do not make a to-do. Sharees cannot
# set the flag (ADR 0054 section 2). ADR 0053 section 5 (a save is checked by version).

@module:notes
Feature: Notes to-do flag and to-do view

  A person marks any note as a to-do, with an optional end date. The to-do view
  lists the flagged notes of the person's personal space and families, earliest
  end date first, then notes without a date, newest update first.

  @wip
  Scenario: I mark a note as to-do without an end date
    Given Anna is signed in
    And Anna has a personal note "Call the plumber"
    When Anna marks the note "Call the plumber" as to-do without an end date
    Then the note "Call the plumber" is a to-do without an end date

  @wip
  Scenario: I mark a note as to-do with an end date
    Given Anna is signed in
    And Anna has a personal note "Tax return"
    When Anna marks the note "Tax return" as to-do with the end date "2026-12-20"
    Then the note "Tax return" is a to-do with the end date "2026-12-20"

  @wip
  Scenario: I mark a checklist note and a plain text note as to-do
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna marks the note "Packing" as to-do without an end date
    And Anna marks the note "Gift ideas" as to-do without an end date
    Then Anna sees the notes "Packing" and "Gift ideas" in the to-do view

  @wip
  Scenario: I change the end date of a to-do
    Given Anna is signed in
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna changes the end date of the to-do "Tax return" to "2026-12-31"
    Then the note "Tax return" is a to-do with the end date "2026-12-31"

  @wip
  Scenario: I clear the end date of a to-do
    Given Anna is signed in
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna clears the end date of the to-do "Tax return"
    Then the note "Tax return" is a to-do without an end date

  @wip
  Scenario: I remove the to-do flag from a note
    Given Anna is signed in
    And Anna has a personal note "Call the plumber" that is a to-do without an end date
    When Anna removes the to-do flag from the note "Call the plumber"
    Then the note "Call the plumber" is not a to-do

  @wip
  Scenario: Marking a note as to-do twice changes nothing
    Given Anna is signed in
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna marks the note "Tax return" as to-do with the end date "2026-12-20"
    Then the note "Tax return" is a to-do with the end date "2026-12-20"
    And the version of the note "Tax return" is 2

  @wip
  Scenario: To-do notes are listed by end date, then undated, then newest update
    Given Anna is signed in
    And Anna has a personal note "Undated" that is a to-do without an end date
    And Anna has a personal note "Later" that is a to-do with the end date "2027-01-10"
    And Anna has a personal note "Soon" that is a to-do with the end date "2026-12-15"
    When Anna lists the to-dos sorted by end date
    Then the to-dos are listed in the order "Soon", "Later", "Undated"

  @wip
  Scenario: Overdue to-dos come before upcoming ones
    Given Anna is signed in
    And Anna has a personal note "Old form" that is a to-do with the end date "2026-11-01"
    And Anna has a personal note "Next week" that is a to-do with the end date "2026-12-18"
    When Anna lists the to-dos sorted by end date
    Then the to-dos are listed in the order "Old form", "Next week"

  @wip
  Scenario: The to-do list pages across the end date boundary
    Given Anna is signed in
    And Anna has 3 personal to-dos with the end date "2026-12-15" and 2 with the end date "2026-12-16"
    When Anna lists the to-dos with a page size of 2
    Then the first page has 2 to-dos
    And the second page has 2 to-dos
    And the third page has 1 to-do

  @wip
  Scenario: A note that is not a to-do is not in the to-do list
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna lists the to-dos sorted by end date
    Then the to-do list is empty

  @wip
  Scenario: A trashed to-do is not in the to-do list and returns when restored
    Given Anna is signed in
    And Anna has a personal note "Tax return" that is a to-do with the end date "2026-12-20"
    And Anna has deleted the note "Tax return"
    When Anna lists the to-dos sorted by end date
    Then the to-do list is empty
    When Anna restores the note "Tax return"
    And Anna lists the to-dos sorted by end date
    Then the to-dos are listed in the order "Tax return"

  @wip
  Scenario: An archived to-do is not in the to-do list
    Given Anna is signed in
    And Anna has an archived personal note "Tax return" that is a to-do with the end date "2026-12-20"
    When Anna lists the to-dos sorted by end date
    Then the to-do list is empty

  @wip
  Scenario: A family note flagged by one member is in the to-do list of every member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Shopping" that is a to-do without an end date in the family "Home"
    When Ben lists the to-dos of the family "Home"
    Then Ben sees the to-do "Shopping"

  @wip
  Scenario: A to-do keeps its flag and end date when moved to another owner
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Shopping" that is a to-do with the end date "2026-12-20"
    When Anna moves the note "Shopping" to the family "Home"
    Then the note "Shopping" in the family "Home" is a to-do with the end date "2026-12-20"

  @wip
  Scenario: I can combine the to-do filter with a tag and with search
    Given Anna is signed in
    And Anna has a personal note "Tax return #home" that is a to-do with the end date "2026-12-20"
    And Anna has a personal note "Shopping #home" that is a to-do without an end date
    And Anna has a personal note "Holiday #home" with the content "Beach"
    When Anna lists the to-dos with the tag "home"
    Then the to-dos are listed in the order "Tax return #home", "Shopping #home"
    When Anna searches the to-dos for "tax"
    Then the to-dos are listed in the order "Tax return #home"

  @wip
  Scenario: A person I shared a note with cannot mark it as to-do
    Given Anna is signed in
    And Ben is signed in
    And Anna has a personal note "Packing" shared with Ben for editing
    When Ben marks the note "Packing" as to-do without an end date
    Then the request is refused with status 403

  @wip
  Scenario: A person who cannot see a note gets not found when marking it
    Given Anna is signed in
    And Ben is signed in
    And Anna has a personal note "Diary"
    When Ben marks the note "Diary" as to-do without an end date
    Then the request is refused with status 404

  @wip
  Scenario: An end date without the to-do flag is refused
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna sets the end date "2026-12-20" on the note "Gift ideas" without the to-do flag
    Then the request is refused with status 400

  @wip
  Scenario: An invalid end date is refused
    Given Anna is signed in
    And Anna has a personal note "Tax return"
    When Anna marks the note "Tax return" as to-do with the end date "2026-02-30"
    Then the request is refused with status 400
