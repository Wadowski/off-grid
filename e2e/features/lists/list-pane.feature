# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists
Feature: The desktop lists page with a collections rail and a list cards pane

  The lists page shows a rail of collections, a pane of list cards and a detail area.
  A person picks a collection in the rail, filters and sorts its lists, scrolls to older
  lists and restores lists from the trash.

  @screen:lists-desktop-list
  Scenario: A list card shows its name, type, owner, item count, progress and updated time
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with 2 of 5 items done
    When Anna opens the lists page on a desktop screen
    Then the lists pane shows a card for "Groceries" with the type "Shopping", the label "Personal" and "5 items"
    And the list card shows the progress "2 of 5 done"
    And the list card shows the time it was last updated

  Scenario: A card of a family list shows the family name
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna belongs to the family "Kowalski" with a general list "Chores"
    When Anna opens the lists page on a desktop screen
    Then the list card for "Chores" shows the label "Kowalski"

  Scenario: A shared list shows "Shared" and an unshared list does not
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books" shared with "Marek Kowalski"
    And Anna has a personal general list "Ideas" that is not shared
    When Anna opens the lists page on a desktop screen
    Then the list card for "Books" shows the sharing indicator "Shared"
    And the list card for "Ideas" does not show a sharing indicator

  Scenario: A list without items shows no progress
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Ideas" without items
    When Anna opens the lists page on a desktop screen
    Then the list card for "Ideas" shows "No items yet"
    And the list card for "Ideas" shows no progress

  Scenario: The rail shows the collections with their counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna has a personal shopping list "Groceries"
    And Anna belongs to the family "Kowalski" with a general list "Chores"
    When Anna opens the lists page on a desktop screen
    Then the lists rail shows "All lists" with 3, "General" with 2, "Shopping" with 1, "Personal" with 2 and "Kowalski" with 1

  Scenario: Opening Shopping shows only shopping lists
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna has a personal shopping list "Groceries"
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Shopping" collection
    Then the lists pane shows a card for "Groceries"
    And the lists pane shows no card for "Books"

  Scenario: Opening a family shows only the lists of that family
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna belongs to the family "Kowalski" with a general list "Chores"
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Kowalski" collection
    Then the lists pane shows a card for "Chores"
    And the lists pane shows no card for "Books"

  @screen:lists-desktop-list-selected
  Scenario: Opening a card marks it as current and puts it in the address
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    When Anna opens the lists page on a desktop screen
    And Anna opens the card "Books"
    Then the card "Books" is marked as current
    And the address names the list "Books"

  Scenario: The selected collection stays after a reload
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Shopping" collection
    And Anna reloads the page
    Then the "Shopping" collection is marked as current

  Scenario: Filtering by title narrows the lists
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna has a personal general list "Chores"
    When Anna opens the lists page on a desktop screen
    And Anna filters the lists by "boo"
    Then the lists pane shows a card for "Books"
    And the lists pane shows no card for "Chores"

  Scenario: Filtering shows the number of results and disables the sort
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna has a personal general list "Chores"
    When Anna opens the lists page on a desktop screen
    And Anna filters the lists by "boo"
    Then the lists pane count reads "1 result"
    And the lists sort control is disabled

  Scenario: A filter without a match offers to clear it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    When Anna opens the lists page on a desktop screen
    And Anna filters the lists by "zzz"
    Then the lists pane says "No lists match your filter"
    When Anna clears the filter
    Then the lists pane shows a card for "Books"

  Scenario: Lists are sorted by name
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna has a personal general list "Chores"
    When Anna opens the lists page on a desktop screen
    And Anna sorts the lists by "Name"
    Then the lists pane shows the cards in the order "Books", "Chores"

  Scenario: Lists are sorted by newest first by default
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna then has a personal general list "Chores"
    When Anna opens the lists page on a desktop screen
    Then the lists pane shows the cards in the order "Chores", "Books"

  Scenario: The chosen sort is remembered
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And Anna has a personal general list "Chores"
    When Anna opens the lists page on a desktop screen
    And Anna sorts the lists by "Name"
    And Anna reloads the page
    Then the lists sort control shows "Name"

  Scenario: Scrolling to the end loads the next lists
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has 51 personal general lists
    When Anna opens the lists page on a desktop screen
    And Anna scrolls the lists pane to the end
    Then the lists pane shows 51 cards

  Scenario: A collection without lists shows an empty state
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the lists page on a desktop screen
    Then the lists pane says "No lists here yet"

  @screen:lists-desktop-list-loading
  Scenario: The pane shows a loading state while the lists load
    Given I am signed in as "Anna Kowalska", a regular member
    And the lists are slow to load
    When Anna opens the lists page on a desktop screen
    Then the lists pane shows a loading state

  Scenario: A failed load offers to try again
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    And loading the lists fails once
    When Anna opens the lists page on a desktop screen
    Then the lists pane says "Could not load lists"
    When Anna chooses "Try again"
    Then the lists pane shows a card for "Books"

  Scenario: An empty trash shows an empty state
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Trash" collection
    Then the lists pane says "Trash is empty"

  @screen:lists-desktop-trash
  Scenario: Restoring a deleted list returns it and lowers the trash count
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a deleted personal general list "Books"
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Trash" collection
    And Anna restores the list "Books"
    Then the lists rail shows "Trash" with 0
    And the lists pane shows no card for "Books"

  @a11y
  Scenario: A card opens with the keyboard and the page has no accessibility violations
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books"
    When Anna opens the lists page on a desktop screen
    And Anna opens the card "Books" with the keyboard
    Then the card "Books" is marked as current
    And the lists page has no accessibility violations in the light and dark themes
