# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 section 1 (a personal note is visible to its owner only),
# section 2 (title and content limits, empty title) and section 5 (version
# check on save).

@module:notes
Feature: Personal notes

  A person keeps notes that nobody else can see. A note has a title and
  markdown text, and a save that is based on an old version of the note is
  refused so that text is never replaced by accident.

  @wip
  Scenario: I create a personal note
    Given Anna is signed in
    When Anna creates a personal note "Gift ideas" with the content "Wooden spoon"
    Then Anna sees the note "Gift ideas" in her personal notes
    And the note "Gift ideas" has the content "Wooden spoon"

  @wip
  Scenario: I create a note without a title
    Given Anna is signed in
    When Anna creates a personal note with no title and the content "Call the plumber"
    Then Anna sees a personal note shown as "Untitled"

  @wip
  Scenario: I edit a note and the change is saved
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna edits the note "Gift ideas" to the content "Wooden spoon and a scarf"
    Then the note "Gift ideas" has the content "Wooden spoon and a scarf"

  @wip
  Scenario: Typing in a note saves it without a button
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna types more text into the note "Gift ideas" and pauses
    Then the note "Gift ideas" is saved with the new text
    And Anna sees that the note is saved

  @wip
  Scenario: A save based on an old version is refused with a conflict notice
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" on her phone
    And Anna has edited the note "Gift ideas" on her laptop to the content "Wooden spoon and a scarf"
    When Anna saves the note "Gift ideas" from her phone with the content "Wooden spoon and a lamp"
    Then Anna is told the note was changed in the meantime
    And the note "Gift ideas" has the content "Wooden spoon and a scarf"

  @wip
  Scenario: The conflict notice never shows the text of the note
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has opened the note "Gift ideas" on her phone
    And Anna has edited the note "Gift ideas" on her laptop to the content "Wooden spoon and a scarf"
    When Anna saves the note "Gift ideas" from her phone with the content "Wooden spoon and a lamp"
    Then the conflict notice shows no title and no text of the note

  @wip
  Scenario: A note with a title over the limit is refused
    Given Anna is signed in
    When Anna creates a personal note with a title of 201 characters
    Then Anna is told the title is too long
    And Anna sees no personal notes

  @wip
  Scenario: A note with content over the limit is refused
    Given Anna is signed in
    When Anna creates a personal note with content of 200001 characters
    Then Anna is told the content is too long
    And Anna sees no personal notes

  @wip
  Scenario: A personal note is not visible to a family member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Ben opens his notes
    Then Ben sees no note "Gift ideas"
