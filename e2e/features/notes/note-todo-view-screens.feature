# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes @ui
Feature: The to-do view on desktop and phone

  The to-do view lists the notes with open checklist items across my personal notes and
  my families, newest update first. Each card shows how far the note is and its first open
  items. I can tick an item on the card; the card leaves the view when its last open item
  is ticked.

  @screen:notes-todo-desktop
  Scenario: The rail shows a To-do entry with the number of notes that have open items
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna has a personal note "Lasagne" with the content "Layer the sauce"
    When Anna opens the notes page on a desktop screen
    Then the collections rail shows the To-do entry with a count of 1

  @screen:notes-todo-desktop
  Scenario: The to-do list shows the notes of my personal space and of my family with their progress
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna is a member of the family "Kowalski"
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna has ticked the item "Passport" of the note "Packing"
    And Anna has a note "Shopping" with the checklist items "Milk" and "Bread" in the family "Kowalski"
    When Anna opens the to-do view on a desktop screen
    Then the to-do list shows the card "Shopping" with the owner label "Kowalski"
    And the card "Packing" shows the progress "1 of 2 items done"

  Scenario: A to-do card shows its first three open items and how many more there are
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the open to-do items "Passport", "Charger", "Adapter" and "Map"
    When Anna opens the to-do view on a desktop screen
    Then the card "Packing" lists the open items "Passport", "Charger" and "Adapter"
    And the card "Packing" shows "+1 more open items"

  @screen:notes-todo-desktop
  Scenario: I tick an item on a card and the progress and the rail count change
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    When Anna opens the to-do view on a desktop screen
    And Anna ticks the item "Passport" on the card "Packing"
    Then the card "Packing" shows the progress "1 of 2 items done"
    And the collections rail shows the To-do entry with a count of 1

  Scenario: The card leaves the to-do list when I tick its last open item
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna has ticked the item "Passport" of the note "Packing"
    When Anna opens the to-do view on a desktop screen
    And Anna ticks the item "Charger" on the card "Packing"
    Then the to-do list does not show the card "Packing"
    And the collections rail shows the To-do entry with a count of 0

  Scenario: A note changed elsewhere is reloaded and the person is told so
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna opens the to-do view on a desktop screen
    And someone else changes the note "Packing" to the checklist items "Passport", "Charger" and "Map"
    When Anna ticks the item "Passport" on the card "Packing"
    Then the notice "This note changed. The list is up to date again." is shown
    And the card "Packing" shows the progress "0 of 3 items done"

  @screen:notes-todo-desktop
  Scenario: With nothing to do the to-do list says so
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" with the content "Layer the sauce"
    When Anna opens the to-do view on a desktop screen
    Then the to-do list says "Nothing to do"

  Scenario: A note without a checklist, with all items done or in the trash is not in the to-do list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" with the content "Layer the sauce"
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna has ticked the item "Passport" of the note "Packing"
    And Anna has ticked the item "Charger" of the note "Packing"
    And Anna has a personal note "Old list" with the checklist items "Milk" and "Bread"
    And Anna has deleted the note "Old list"
    When Anna opens the to-do view on a desktop screen
    Then the to-do list says "Nothing to do"

  @screen:notes-mobile-folders
  Scenario: The phone Folders screen shows a To-do card with the count
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    When Anna opens the notes page on a phone
    Then the Folders screen shows the To-do card with a count of 1

  @screen:notes-todo-mobile
  Scenario: On a phone I tick an item on a to-do card with a touch target of at least 44 pixels
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    When Anna opens the to-do view on a phone
    Then the to-do list shows the card "Packing" with the open items "Passport" and "Charger"
    And each open item on the to-do list is at least 44 pixels high
    When Anna ticks the item "Passport" on the card "Packing"
    Then the card "Packing" shows the progress "1 of 2 items done"

  Scenario: Opening a card opens the note in the editor
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    When Anna opens the to-do view on a desktop screen
    And Anna opens the card "Packing" from the to-do list
    Then the address shows the note "Packing" in the to-do view
