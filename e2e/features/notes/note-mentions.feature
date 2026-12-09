# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: mention rules are not fixed by an ADR; OG-234 decides them and
# these scenarios state only what OG-226 lists (a mention notifies the member;
# only people who can see the note can be mentioned). ADR 0053 section 7 (a
# move to another owner sends no mention notice). ADR 0054 last paragraph (a
# mention never grants access).

@module:notes
Feature: Mentions in notes

  A person can mention a family member in a family note. The member gets a
  notice in the inbox. Only people who can see the note can be mentioned, and
  a mention never gives anybody access to a note.

  Scenario: A mentioned family member gets a notice
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    When Anna saves the family note "Weekly menu" in "Home" with the content "@Ben please buy the pasta"
    Then Ben has one unread inbox item about a mention by Anna

  Scenario: The mention notice does not carry the text of the note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    When Anna saves the family note "Weekly menu" in "Home" with the content "@Ben please buy the pasta"
    Then the inbox item of Ben shows no title and no text of the note

  Scenario: Saving the same mention again does not notify twice
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has saved the family note "Weekly menu" in "Home" with the content "@Ben please buy the pasta"
    When Anna edits the note "Weekly menu" to the content "@Ben please buy the pasta and the salad"
    Then Ben has one unread inbox item about a mention by Anna

  Scenario: A person who cannot see the note cannot be mentioned
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    When Anna saves the family note "Weekly menu" in "Home" with the content "@Cara please buy the pasta"
    Then Cara has no unread inbox items
    And Cara sees no note "Weekly menu"

  Scenario: A mention in a personal note notifies nobody
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    When Anna creates a personal note "Gift ideas" with the content "@Ben knows the size"
    Then Ben has no unread inbox items

  # Blocked on the note move API (not implemented yet): stays @wip until it exists.
  @wip
  Scenario: Moving a note to another owner sends no mention notice
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Pancakes" with the content "@Ben likes these"
    When Anna moves the note "Pancakes" to the family "Home"
    Then Ben has no unread inbox items

  @wip
  Scenario: A person with edit access can mention a person who can see the note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    And Anna has shared the note "Weekly menu" with Cara for editing
    When Cara saves the note "Weekly menu" with the content "@Ben please buy the pasta"
    Then Ben has one unread inbox item about a mention by Cara

  @wip
  Scenario: A person with edit access cannot mention a person who has no access to the note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Dan belongs to a family of his own
    And Anna has a note "Weekly menu" in the family "Home"
    And Anna has shared the note "Weekly menu" with Cara for editing
    When Cara saves the note "Weekly menu" with the content "@Dan please buy the pasta"
    Then Dan has no unread inbox items
