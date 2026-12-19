# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 4 (a mention in item text notifies the mentioned
# person, the notice carries no item text, saving the same mention again does not
# notify twice, and a mention never grants access). ADR 0057 (mention rules).

@module:lists
Feature: Mentions in lists

  A person can mention a family member in the text of an item. The person
  mentioned gets a notice in the inbox. Only people who can see the list can be
  mentioned.

  @wip
  Scenario: A mentioned family member gets a notice
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    When Anna adds the item "@Ben, buy the good coffee" to the list "Groceries"
    Then Ben has one unread inbox item about a mention by Anna in a list

  @wip
  Scenario: The mention notice does not carry the text of the item
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    When Anna adds the item "@Ben, buy the good coffee" to the list "Groceries"
    Then the inbox item of Ben shows no title and no text of the item

  @wip
  Scenario: Saving the same mention again does not notify twice
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "@Ben, buy the good coffee"
    When Anna changes the item "@Ben, buy the good coffee" to "@Ben, buy the good coffee and tea"
    Then Ben has one unread inbox item about a mention by Anna in a list

  @wip
  Scenario: A person who cannot see the list cannot be mentioned
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a family shopping list "Groceries" in the family "Home"
    When Anna adds the item "@Cara, buy the good coffee" to the list "Groceries"
    Then Cara has no unread inbox items
    And the item "@Cara, buy the good coffee" is shown as plain text

