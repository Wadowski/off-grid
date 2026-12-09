# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0054 section 1 (one active user per share; the owner and
# family members are refused as targets), section 2 (levels view and edit),
# section 3 (who can share and who can change a share), section 4 (trash,
# restore and move), section 5 (a note that is not visible is not found; a
# forbidden action on a visible note is refused as forbidden) and section 6
# (the "note shared with you" notice carries no title). ADR 0053 section 5
# (version check on save).

@module:notes
Feature: Sharing a note with one person

  The owner of a personal note, or any member of the family for a family note,
  can share the note with one other person who has an account on the server. A
  person who can view a shared note reads it, and a person who can edit it can
  also save changes. A shared note never changes who owns it or where it is
  filed.

  Scenario: I share a note for viewing
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna shares the note "Gift ideas" with Ben for viewing
    Then Ben sees the note "Gift ideas" with the content "Wooden spoon" in his shared notes

  Scenario: I share a note for editing
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna shares the note "Gift ideas" with Ben for editing
    Then Ben sees the note "Gift ideas" in his shared notes
    And Ben can edit the note "Gift ideas"

  Scenario: Shared notes are grouped by the person who shared them
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Cara belongs to a family of her own
    And Anna has a personal note "Gift ideas"
    And Cara has a personal note "Garden plan"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    And Cara has shared the note "Garden plan" with Ben for viewing
    When Ben opens his shared notes
    Then Ben sees the note "Gift ideas" under Anna
    And Ben sees the note "Garden plan" under Cara

  Scenario: A shared note is not in the notes of the person who received it
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben opens his notes
    Then Ben sees no note "Gift ideas" in his personal notes

  Scenario: A person is told when a note is shared with them
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    When Anna shares the note "Gift ideas" with Ben for viewing
    Then Ben has one unread inbox item about a note shared by Anna
    And the share notice for Ben shows no title and no text of the note

  Scenario: A family member shares a family note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    When Ben shares the note "Weekly menu" with Cara for viewing
    Then Cara sees the note "Weekly menu" in her shared notes

  Scenario: A family note cannot be shared with a member of the family
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home"
    When Anna tries to share the note "Weekly menu" with Ben for viewing
    Then Anna is told this person cannot be chosen

  Scenario: A note cannot be shared with its owner
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    When Anna tries to share the note "Gift ideas" with herself for viewing
    Then Anna is told this person cannot be chosen

  Scenario: A note cannot be shared with someone who has no account
    Given Anna is signed in
    And Anna has a personal note "Gift ideas"
    When Anna tries to share the note "Gift ideas" with a person who has no account
    Then Anna is told this person cannot be chosen

  Scenario: A person with view access cannot save changes
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben tries to save the note "Gift ideas" with the content "Wooden spoon and a lamp"
    Then Ben is told the note change is not allowed
    And the note "Gift ideas" has the content "Wooden spoon"

  Scenario Outline: A person with view access cannot organize or remove the note
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben tries to <action>
    Then Ben is told the note change is not allowed

    Examples:
      | action                                   |
      | delete the note "Gift ideas"             |
      | pin the note "Gift ideas"                |
      | archive the note "Gift ideas"            |
      | move the note "Gift ideas" into a folder |
      | delete the note "Gift ideas" for good    |

  Scenario: A person with view access cannot share the note again
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Cara belongs to a family of her own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben tries to share the note "Gift ideas" with Cara for viewing
    Then Ben is told the note change is not allowed

  Scenario: A person with edit access saves changes
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has shared the note "Gift ideas" with Ben for editing
    When Ben saves the note "Gift ideas" without having opened it, with the content "Wooden spoon and a lamp"
    Then Anna sees the note "Gift ideas" with the content "Wooden spoon and a lamp"

  Scenario Outline: A person with edit access cannot organize or remove the note
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for editing
    When Ben tries to <action>
    Then Ben is told the note change is not allowed

    Examples:
      | action                                   |
      | delete the note "Gift ideas"             |
      | pin the note "Gift ideas"                |
      | archive the note "Gift ideas"            |
      | move the note "Gift ideas" into a folder |
      | delete the note "Gift ideas" for good    |

  Scenario: A person with edit access cannot share the note again
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Cara belongs to a family of her own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for editing
    When Ben tries to share the note "Gift ideas" with Cara for viewing
    Then Ben is told the note change is not allowed

  Scenario: A save by a person with edit access based on an old version conflicts
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has shared the note "Gift ideas" with Ben for editing
    And Ben has opened the note "Gift ideas"
    And Anna has edited the note "Gift ideas" to the content "Wooden spoon and a scarf"
    When Ben saves the note "Gift ideas" with the content "Wooden spoon and a lamp"
    Then Ben is told the note was changed in the meantime
    And Anna sees the note "Gift ideas" with the content "Wooden spoon and a scarf"

  Scenario: A saved change by a person with edit access does not change the folder or pin
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes" in the folder "Recipes"
    And Anna has pinned the note "Pancakes"
    And Anna has shared the note "Pancakes" with Ben for editing
    When Ben saves the note "Pancakes" without having opened it, with the content "Flour and eggs"
    Then Anna sees the note "Pancakes" in the folder "Recipes"
    And the note "Pancakes" is pinned

  Scenario: The owner changes a share from viewing to editing
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Anna changes the share of the note "Gift ideas" with Ben to editing
    Then Ben can edit the note "Gift ideas"

  Scenario: The owner removes a share
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Anna removes the share of the note "Gift ideas" with Ben
    Then Ben sees no note "Gift ideas" in his shared notes

  Scenario: A family admin removes a share that a member made
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna is an admin of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    And Ben has shared the note "Weekly menu" with Cara for viewing
    When Anna removes the share of the note "Weekly menu" with Cara
    Then Cara sees no note "Weekly menu" in her shared notes

  Scenario: A person with a share leaves it
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Ben leaves the shared note "Gift ideas"
    Then Ben sees no note "Gift ideas" in his shared notes
    And Anna sees the note "Gift ideas" in her personal notes

  Scenario: A person with view access cannot remove the share of someone else
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Cara belongs to a family of her own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    And Anna has shared the note "Gift ideas" with Cara for viewing
    When Ben tries to remove the share of the note "Gift ideas" with Cara
    Then Ben is told the note change is not allowed

  Scenario: A trashed note is hidden from the person it is shared with
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Anna deletes the note "Gift ideas"
    Then Ben sees no note "Gift ideas" in his shared notes

  Scenario: A restored note shows again to the person it is shared with
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    And Anna has deleted the note "Gift ideas"
    When Anna restores the note "Gift ideas"
    Then Ben sees the note "Gift ideas" in his shared notes

  Scenario: A note deleted for good is gone for the person it is shared with
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    And Anna has deleted the note "Gift ideas"
    When Anna confirms deleting the note "Gift ideas" for good
    Then Ben sees no note "Gift ideas" in his shared notes

  Scenario: Moving a shared note into a folder keeps the share
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes"
    And Anna has shared the note "Pancakes" with Ben for viewing
    When Anna moves the note "Pancakes" into the folder "Recipes"
    Then Ben sees the note "Pancakes" in his shared notes

  Scenario: Shares made by a member who leaves the family end
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    And Ben has shared the note "Weekly menu" with Cara for viewing
    When Ben leaves the family "Home"
    Then Cara sees no note "Weekly menu" in her shared notes

  Scenario: A person who is not allowed to see a note cannot share it
    Given Anna is signed in
    And Cara belongs to a family of her own
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    When Cara tries to share the note "Gift ideas" with Ben for viewing
    Then Cara is told the note cannot be found

  Scenario: A person with no share cannot open the note
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    When Ben tries to open the note "Gift ideas"
    Then Ben is told the note cannot be found

  @wip
  Scenario: Removing a share removes the note from the search of the person it was shared with
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Anna removes the share of the note "Gift ideas" with Ben
    And Ben searches his notes for "Wooden"
    Then the search does not find the note "Gift ideas"

  @wip
  Scenario: Removing a share removes the note from the to-do view of the person it was shared with at once
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna has shared the note "Packing" with Ben for viewing
    When Anna removes the share of the note "Packing" with Ben
    And Ben opens the notes to-do view
    Then Ben sees no note "Packing" in the to-do view
