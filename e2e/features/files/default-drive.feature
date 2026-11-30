# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files @ui @wip
Feature: Files opens on the personal drive

  Opening Files without choosing a drive shows the personal drive, so the
  folders and the upload area are ready straight away.

  @screen:files-default-drive
  Scenario: Anna opens Files from the sidebar and lands on her personal drive
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    When Anna opens Files from the sidebar
    Then the drive "Personal" is the active drive in the sidebar
    And the folder list shows "Photos"
    And the Files Upload button is enabled

  Scenario: On a phone Anna opens Files and lands on her personal drive
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    When Anna opens the Files page on a phone
    Then the folder list shows "Photos"
