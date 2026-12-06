# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 section 1 (a note or folder that is not visible is not
# found, never forbidden). ADR 0054 section 5 (a share, like a note, is not
# found by a person who cannot see its note) and section 1 (display names only,
# no folder names, are exposed to people outside the family). ADR 0055
# section 3 (a link with a hidden end is not found).

@module:notes
Feature: Notes isolation between families and people

  A person sees only the notes, folders, shares and links they are allowed to
  see. Everything else is answered as not found, so nobody learns that it
  exists.

  @wip
  Scenario: Another family's note cannot be found
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    When Cara tries to open the note "Weekly menu"
    Then Cara is told the note cannot be found

  @wip
  Scenario: Another family's note cannot be moved
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    When Cara tries to move the note "Weekly menu" to her personal notes
    Then Cara is told the note cannot be found

  @wip
  Scenario: Another family's note cannot be deleted
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    When Cara tries to delete the note "Weekly menu"
    Then Cara is told the note cannot be found
    And Ben sees the note "Weekly menu" in the notes of the family "Home"

  @wip
  Scenario: Another family's folder cannot be found
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note folder "Trips" in the family "Home"
    When Cara tries to open the note folder "Trips"
    Then Cara is told the note folder cannot be found

  @wip
  Scenario: A note cannot be put into another family's folder
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note folder "Trips" in the family "Home"
    And Cara has a personal note "Packing"
    When Cara tries to move the note "Packing" into the folder "Trips" of the family "Home"
    Then Cara is told the note folder cannot be found

  @wip
  Scenario: A personal note is not found by a family member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Gift ideas"
    When Ben tries to open the note "Gift ideas"
    Then Ben is told the note cannot be found

  @wip
  Scenario: The tags of another family are not listed
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" with the content "Pasta #dinner" in the family "Home"
    When Cara opens her tags
    Then Cara sees no tag "dinner"

  @wip
  Scenario: The shares of another family's note cannot be listed
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Dan belongs to a family of his own
    And Anna has a note "Weekly menu" in the family "Home"
    And Anna has shared the note "Weekly menu" with Dan for viewing
    When Cara tries to open the shares of the note "Weekly menu"
    Then Cara is told the note cannot be found

  @wip
  Scenario: A share cannot be added to another family's note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Dan belongs to a family of his own
    And Anna has a note "Weekly menu" in the family "Home"
    When Cara tries to share the note "Weekly menu" with Dan for viewing
    Then Cara is told the note cannot be found

  @wip
  Scenario: A person with a share does not see the folders of the note owner
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note folder "Surprise party"
    And Anna has a personal note "Gift ideas" in the folder "Surprise party"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben opens his notes
    Then Ben sees no note folder "Surprise party"

  @wip
  Scenario: A person with a share does not see the other notes of the owner
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has a personal note "Diary"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben tries to open the note "Diary"
    Then Ben is told the note cannot be found

  @wip
  Scenario: The links of another family's note cannot be listed
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Trip plan" in the family "Home"
    And Anna has an event "Flight" in a family calendar of "Home"
    And Anna has linked the note "Trip plan" to the event "Flight"
    When Cara tries to open the links of the note "Trip plan"
    Then Cara is told the note cannot be found

  @wip
  Scenario: Another family's note cannot be linked
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Trip plan" in the family "Home"
    And Cara has an event "Her flight" in a personal calendar
    When Cara tries to link the note "Trip plan" to the event "Her flight"
    Then Cara is told the note cannot be found
