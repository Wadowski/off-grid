# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui @motion
Feature: Animated dialogs

  A dialog fades and scales in when it opens, and fades and scales out when it
  closes. The animation never holds up closing: focus goes back to the control
  that opened the dialog at once, and the dialog leaves the screen after the
  exit has played. With reduced motion turned on, a dialog opens and closes
  without any animation.

  Scenario: Opening the New folder dialog animates it in
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    Then the New folder dialog is open
    And the New folder dialog animates its opening

  Scenario: Escape closes the dialog and returns focus to the control that opened it
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    And Anna presses Escape in the New folder dialog
    Then the New folder dialog is closed
    And the focus is back on the New folder button

  Scenario: With reduced motion on, the New folder dialog opens without animation
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    When Anna opens the files page on a desktop screen
    And Anna chooses New folder
    Then the New folder dialog is open
    And the New folder dialog does not animate
