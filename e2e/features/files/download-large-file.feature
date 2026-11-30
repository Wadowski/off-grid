# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files @wip
Feature: Downloading a large file through a one-time link

  A person downloads a file through a link that the server issues for that
  file. The bytes arrive whole, without the person's sign-in being sent with
  the link. A link for an attachment works once. A person who cannot see a
  file, or a folder, cannot get a link for it.

  Scenario: Anna downloads a 64 MiB file through a link and gets all its bytes
    Given a new person Anna signs up
    And Anna has a 64 MiB file "Large.bin" in her personal drive
    When Anna gets a download link for "Large.bin"
    And Anna fetches the download link without signing in
    Then Anna gets all 64 MiB of "Large.bin" with the same checksum

  Scenario: A download link works only once
    Given a new person Anna signs up
    And Anna has a file "Notes.txt" with the content "first draft" in her personal drive
    And Anna gets a download link for "Notes.txt"
    And Anna fetches the download link without signing in
    When Anna fetches the download link without signing in again
    Then the link is reported as not found

  Scenario: An unknown link is reported as not found
    Given a new person Anna signs up
    When Anna fetches a link that was never issued
    Then the link is reported as not found

  Scenario: Ben cannot get a link for a file in a family he is not in
    Given a new person Anna signs up
    And a new family named "The Smiths" is created by Anna
    And Anna has a file "Plan.txt" with the content "family plan" in the family drive of "The Smiths"
    And a new person Ben signs up
    When Ben gets a download link for "Plan.txt" from the family drive of "The Smiths"
    Then Ben sees that the file is not found

  Scenario: A folder cannot get a download link
    Given a new person Anna signs up
    And Anna has a folder "Photos" in her personal drive
    When Anna gets a download link for the folder "Photos"
    Then Anna sees that the item is a folder

  @ui
  Scenario: Anna downloads a 64 MiB file from the details panel and the browser saves all of it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a 64 MiB file "Large.bin" in her personal drive
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Large.bin"
    And Anna downloads the file from its details
    Then the browser saves "Large.bin" with 64 MiB of content
