# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files @ui
Feature: Files accessibility

  The views that hold the most files are checked for serious accessibility
  violations: the trash of a personal drive and the family drive with folders
  and files in it.

  @a11y
  Scenario: The trash with a trashed file has no serious accessibility violations
    Given a new person Anna signs up
    And Anna creates a family of their own named "Anna Home"
    And Anna has a folder "Documents" with a trashed file "Old receipt.pdf"
    When I sign in as the family member "Anna"
    And I open the Files page in the browser
    And I open the trash
    Then the entry "Old receipt.pdf" is listed in the trash
    And the page has no serious accessibility violations

  @a11y
  Scenario: The family drive with a folder and a file has no serious accessibility violations
    Given a new person Anna signs up
    And a new family named "The Smiths" is created by Anna
    And Anna has a folder "Plans" in the family drive of "The Smiths"
    And Anna has a file "Plan.txt" in the family drive of "The Smiths"
    When I sign in as the family member "Anna"
    And I open the Files page in the browser
    And I choose the drive "The Smiths" in the sidebar
    Then the folder list shows "Plans"
    And the folder list shows "Plan.txt"
    And the page has no serious accessibility violations
