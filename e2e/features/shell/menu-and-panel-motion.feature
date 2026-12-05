# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui @motion
Feature: Animated menus and floating panels

  An actions menu fades and scales in from the side of its trigger it opens on,
  and fades and scales out when it closes. Closing never holds up focus: focus goes
  back to the trigger at once. The floating upload panel fades and scales in from
  its corner on the desktop and from the bottom centre on a phone. With reduced
  motion turned on, menus and panels appear without any animation.

  Scenario: Opening the actions menu of a file animates it in
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna opens the actions of the file "Insurance policy.txt"
    Then the actions menu animates its opening

  Scenario: The actions menu opens from its top right corner below the trigger
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna opens the actions of the file "Insurance policy.txt"
    Then the actions menu opens below its trigger from the top right corner

  Scenario: Escape closes the actions menu and returns focus to its trigger
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna opens the actions of the file "Insurance policy.txt" with the keyboard
    And Anna presses Escape
    Then the actions menu is closed
    And the actions button of "Insurance policy.txt" has focus

  Scenario: The floating upload panel animates in from the corner on the desktop
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    Then the floating upload panel animates its opening from the bottom right corner

  Scenario: The upload sheet animates in from the bottom centre on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive on a phone
    And Anna uploads the files "Holiday.txt" from the phone top row
    Then the floating upload panel animates its opening from the bottom centre

  Scenario: With reduced motion on, the actions menu opens without animation
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna opens the actions of the file "Insurance policy.txt"
    Then the actions menu does not animate
