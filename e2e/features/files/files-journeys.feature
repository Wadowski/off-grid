# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files
Feature: Files journeys

  The main Files journeys run from start to finish through the web app: a
  person uploads a file, creates a folder, renames, moves, trashes and
  restores it, and a family member changes the family drive that another
  member sees. Each journey is checked from the point of view of the person
  who makes the change, and ends with an accessibility check.

  @ui @a11y
  Scenario: I upload, create a folder, rename, move, trash and restore a file on desktop
    Given I am a user with a family named "Anna Home"
    When I open the Files page in the browser
    And I upload the file "Trip notes.txt" with the Upload button
    Then the folder list shows "Trip notes.txt"
    When I create the folder "Holidays" from New folder
    Then the folder list shows "Holidays"
    When I rename the entry "Trip notes.txt" to "Packing list.txt"
    Then the folder list shows "Packing list.txt"
    When I move the entry "Packing list.txt" to the folder "Holidays"
    Then the folder list does not show "Packing list.txt"
    When I open the folder "Holidays"
    Then the folder list shows "Packing list.txt"
    When I move the entry "Packing list.txt" to the trash
    Then the folder list does not show "Packing list.txt"
    When I open the trash
    Then the entry "Packing list.txt" is listed in the trash
    When I restore the entry "Packing list.txt" from the trash
    And I go back
    Then the folder list shows "Packing list.txt"
    And the page has no serious accessibility violations

  @ui @a11y
  Scenario: I upload, create a folder, rename, move, trash and restore a file on a phone
    Given I am a user with a family named "Anna Home"
    When I open the Files page on a phone
    And I upload the file "Trip notes.txt" with the Upload button
    Then the folder list shows "Trip notes.txt"
    When I create the folder "Holidays" from New folder
    Then the folder list shows "Holidays"
    When I rename the entry "Trip notes.txt" to "Packing list.txt"
    Then the folder list shows "Packing list.txt"
    When I move the entry "Packing list.txt" to the folder "Holidays"
    Then the folder list does not show "Packing list.txt"
    When I open the folder "Holidays"
    Then the folder list shows "Packing list.txt"
    When I move the entry "Packing list.txt" to the trash
    Then the folder list does not show "Packing list.txt"
    When I open the trash
    Then the entry "Packing list.txt" is listed in the trash
    When I restore the entry "Packing list.txt" from the trash
    And I go back
    Then the folder list shows "Packing list.txt"
    And the page has no serious accessibility violations

  @ui @a11y
  Scenario: A family member uploads to the family drive and another member trashes and restores it
    Given a new person Anna signs up
    And a new family named "The Smiths" is created by Anna
    And a new person Ben signs up
    And Ben is a member of "The Smiths"
    When I sign in as the family member "Anna"
    And I open the Files page in the browser
    And I choose the drive "The Smiths" in the sidebar
    And I upload the file "Shared list.txt" with the Upload button
    Then the folder list shows "Shared list.txt"
    When I sign in as the family member "Ben"
    And I open the Files page in the browser
    And I choose the drive "The Smiths" in the sidebar
    Then the folder list shows "Shared list.txt"
    When I move the entry "Shared list.txt" to the trash
    Then the folder list does not show "Shared list.txt"
    When I open the trash
    And I restore the entry "Shared list.txt" from the trash
    And I sign in as the family member "Anna"
    And I open the Files page in the browser
    And I choose the drive "The Smiths" in the sidebar
    Then the folder list shows "Shared list.txt"
    And the page has no serious accessibility violations
