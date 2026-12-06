# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 section 3 (tags come from "#tag" in the text, are
# lowercased and ignore code; pinned notes sort first; archived notes are
# hidden from the default list).

@module:notes
Feature: Organizing notes with tags, pins and the archive

  Tags are written in the text of a note and are worked out again on every
  save. A person pins the notes that matter and archives the notes that are
  done.

  @wip
  Scenario: A tag in the text becomes a tag of the note
    Given Anna is signed in
    When Anna creates a personal note "Pancakes" with the content "Sunday breakfast #recipes"
    Then the note "Pancakes" is tagged "recipes"

  @wip
  Scenario: A tag is written in lower case
    Given Anna is signed in
    When Anna creates a personal note "Pancakes" with the content "Sunday breakfast #Recipes"
    Then the note "Pancakes" is tagged "recipes"

  @wip
  Scenario: A tag at the start of the text counts
    Given Anna is signed in
    When Anna creates a personal note "Pancakes" with the content "#recipes for Sunday"
    Then the note "Pancakes" is tagged "recipes"

  @wip
  Scenario: A hash inside a word is not a tag
    Given Anna is signed in
    When Anna creates a personal note "Pancakes" with the content "Room c#4 is free"
    Then the note "Pancakes" has no tags

  @wip
  Scenario: A tag in a code span is ignored
    Given Anna is signed in
    When Anna creates a personal note "Shell tips" with the content "Run `echo #notatag` to test"
    Then the note "Shell tips" has no tags

  @wip
  Scenario: A tag in a code block is ignored
    Given Anna is signed in
    When Anna creates a personal note "Shell tips" with a code block that contains "#notatag"
    Then the note "Shell tips" has no tags

  @wip
  Scenario: Editing the text changes the tags
    Given Anna is signed in
    And Anna has a personal note "Pancakes" with the content "Sunday breakfast #recipes"
    When Anna edits the note "Pancakes" to the content "Sunday breakfast #weekend"
    Then the note "Pancakes" is tagged "weekend"
    And the note "Pancakes" is not tagged "recipes"

  @wip
  Scenario: I filter my notes by a tag
    Given Anna is signed in
    And Anna has a personal note "Pancakes" with the content "Sunday breakfast #recipes"
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon #gifts"
    When Anna filters her notes by the tag "recipes"
    Then Anna sees the note "Pancakes"
    And Anna sees no note "Gift ideas"

  @wip
  Scenario: I pin a note and it comes first
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has a personal note "Pancakes"
    When Anna pins the note "Gift ideas"
    Then the first note in Anna's personal notes is "Gift ideas"

  @wip
  Scenario: I unpin a note and it takes its normal place
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has a personal note "Pancakes"
    And Anna has pinned the note "Gift ideas"
    When Anna unpins the note "Gift ideas"
    Then the first note in Anna's personal notes is "Pancakes"

  @wip
  Scenario: I archive a note and it leaves the default list
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    When Anna archives the note "Gift ideas"
    Then Anna sees no note "Gift ideas" in her personal notes
    And Anna sees the note "Gift ideas" when she filters for archived notes

  @wip
  Scenario: I unarchive a note and it returns to the default list
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has archived the note "Gift ideas"
    When Anna unarchives the note "Gift ideas"
    Then Anna sees the note "Gift ideas" in her personal notes

  @wip
  Scenario: Pinning a note does not need the latest version
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    And Anna has opened the note "Gift ideas" on her phone
    And Anna has edited the note "Gift ideas" on her laptop to the content "Wooden spoon"
    When Anna pins the note "Gift ideas" from her phone
    Then the note "Gift ideas" is pinned
    And the note "Gift ideas" has the content "Wooden spoon"
