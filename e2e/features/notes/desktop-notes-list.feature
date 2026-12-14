# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes
Feature: The desktop notes list pane with cards, filter, sort and states

  The notes list sits between the collections rail and the editor. It shows the notes of
  the collection in the address as cards. A person can filter the list by text, sort it,
  open a note from its card and scroll to older notes. The list refreshes after a note
  changes.

  @wip @screen:notes-desktop-list
  Scenario: A note card shows its title, excerpt, tags and updated time
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" with the excerpt "Layer the sauce and the pasta" tagged "#recipes"
    When Anna opens the notes page on a desktop screen
    Then the notes list shows a card for "Lasagne" with the excerpt "Layer the sauce and the pasta" and the tag "#recipes"
    And the card shows the time it was last updated

  @wip
  Scenario: A card shows the folder it is in
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with a note "Lasagne"
    When Anna opens the notes page on a desktop screen
    Then the card for "Lasagne" shows the folder label "Recipes"

  @wip
  Scenario: A card of a family note shows the family name when it is outside a folder
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna belongs to the family "Kowalski" with a note "Groceries list" outside any folder
    When Anna opens the notes page on a desktop screen
    And Anna opens the family "Kowalski" notes list
    Then the card for "Groceries list" shows the folder label "Kowalski"

  @wip
  Scenario: A shared note shows "Shared" and an unshared note does not
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" shared with "Marek Kowalski"
    And Anna has a personal note "Soup" that is not shared
    When Anna opens the notes page on a desktop screen
    Then the card for "Lasagne" shows the sharing indicator "Shared"
    And the card for "Soup" does not show a sharing indicator

  @wip
  Scenario: A note with a checklist shows its progress and a note without one shows none
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Shopping" with 2 of 5 to-dos done
    And Anna has a personal note "Lasagne" without a checklist
    When Anna opens the notes page on a desktop screen
    Then the card for "Shopping" shows the progress "2 of 5 done"
    And the card for "Lasagne" shows no progress

  @wip
  Scenario: A card does not show reading time, thumbnails or table counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" with a table and an image
    When Anna opens the notes page on a desktop screen
    Then the card for "Lasagne" shows no reading time, thumbnail or table count

  @wip
  Scenario: A folder shows the number of notes it holds
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with 3 notes
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    Then the notes list count reads "3 items"

  @wip
  Scenario: Opening a folder lists only that folder's notes and counts them
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with a note "Lasagne"
    And Anna has a personal note "Holiday plan" outside any folder
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    Then the notes list shows only the card "Lasagne"
    And the notes list count reads "1 item"

  @wip @screen:notes-desktop-list-selected
  Scenario: Clicking a card highlights it and puts the note in the address
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" and a personal note "Soup"
    When Anna opens the notes page on a desktop screen
    And Anna clicks the card "Lasagne" in the notes list
    Then the card "Lasagne" is marked as the current note
    And the note "Lasagne" is open

  @wip
  Scenario: The selected note stays selected after a reload
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" and a personal note "Soup"
    When Anna opens the notes page on a desktop screen
    And Anna clicks the card "Lasagne" in the notes list
    And Anna reloads the notes page
    Then the card "Lasagne" is marked as the current note

  @wip
  Scenario: Filtering finds a note by its title and by its text
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" with the excerpt "Layer the sauce"
    And Anna has a personal note "Soup" with the excerpt "Simmer the leeks"
    When Anna opens the notes page on a desktop screen
    And Anna filters the notes list with "lasagne"
    Then the notes list shows only the card "Lasagne"
    When Anna filters the notes list with "leeks"
    Then the notes list shows only the card "Soup"

  @wip
  Scenario: A filter with no match shows the no-match message and Clear filter restores the list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne"
    When Anna opens the notes page on a desktop screen
    And Anna filters the notes list with "zucchini"
    Then the notes list shows the message "No notes match your filter"
    When Anna clicks "Clear filter" in the notes list
    Then the notes list shows only the card "Lasagne"

  @wip
  Scenario: Sorting by title orders the cards alphabetically
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Soup" and a personal note "Apples"
    When Anna opens the notes page on a desktop screen
    And Anna sorts the notes list by "Title"
    Then the notes list shows the cards in the order "Apples", "Soup"

  @wip
  Scenario: Notes are listed most recently updated first by default
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Soup" created first and a personal note "Apples" created second
    When Anna opens the notes page on a desktop screen
    Then the notes list shows the cards in the order "Apples", "Soup"

  @wip
  Scenario: Sorting by Updated shows the most recently updated notes first
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Soup" created first and a personal note "Apples" created second
    When Anna opens the notes page on a desktop screen
    And Anna sorts the notes list by "Title"
    And Anna sorts the notes list by "Updated"
    Then the notes list shows the cards in the order "Apples", "Soup"

  @wip
  Scenario: Sorting by created orders the cards by when they were made
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Soup" created first and a personal note "Apples" created second
    When Anna opens the notes page on a desktop screen
    And Anna sorts the notes list by "Created"
    Then the notes list shows the cards in the order "Apples", "Soup"

  @wip
  Scenario: While a filter is active the sort control is disabled and the count reads results
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" and a personal note "Soup"
    When Anna opens the notes page on a desktop screen
    And Anna filters the notes list with "lasagne"
    Then the notes list sort control is disabled
    And the notes list count reads "1 result"

  @wip
  Scenario: The Trash view shows the empty state
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne"
    When Anna opens the notes page on a desktop screen
    And Anna opens the "Trash" view in the collections rail
    Then the notes list shows the message "No notes here yet"

  @wip
  Scenario: Scrolling to the end loads the next page of notes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has 51 personal notes
    When Anna opens the notes page on a desktop screen
    And Anna scrolls the notes list to its end
    Then the notes list shows 51 cards

  @wip
  Scenario: A note saved elsewhere shows its new title without a reload
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne"
    When Anna opens the notes page on a desktop screen
    And the note "Lasagne" is renamed to "Lasagne al forno" in another session
    And Anna's note is renamed elsewhere
    Then the list shows the new title "Lasagne al forno"

  @wip @screen:notes-desktop-list-loading
  Scenario: The list shows a loading skeleton and then the cards
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne"
    And the notes service is slow
    When Anna opens the notes page on a desktop screen
    Then the notes list shows a loading skeleton
    And the notes list shows the card "Lasagne" once loaded

  @wip
  Scenario: A failed list load shows an error and Try again loads the notes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne"
    And the notes service is unavailable
    When Anna opens the notes page on a desktop screen
    Then the notes list shows the error "Could not load notes"
    When Anna clicks "Try again" in the notes list
    Then the notes list shows only the card "Lasagne"

  @wip
  Scenario: A person with no notes sees the empty state
    Given I am signed in as "Anna Kowalska", a regular member with no notes
    When Anna opens the notes page on a desktop screen
    Then the notes list shows the message "No notes here yet"
    And the notes list shows the hint "Notes you write here will show up in this list."

  @wip @a11y
  Scenario: The notes list can be used with the keyboard and has no accessibility violations
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne"
    When Anna opens the notes page on a desktop screen
    Then Anna can open the card "Lasagne" with the keyboard
    And the notes page has no accessibility violations in light and dark themes

  @wip
  Scenario: New note in the list creates a note in the open folder and opens it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    And Anna selects New note in the notes list
    Then the new note opens in the folder "Recipes"
    And the new note is saved in the folder "Recipes"
