# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files @ui @motion
Feature: Animated upload queue panel

  The upload queue moves with the motion tokens. A new row fades and slides in, a
  finished row fills its progress bar in the good colour, and a failed row shows its
  reason with a fade. Collapsing the panel animates its body closed, and clearing
  finished uploads fades the rows and then the panel out. With reduced motion on,
  every state still shows and nothing moves.

  Scenario: A new upload brings its row in with motion
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button while the upload is slow
    Then the upload row of "Holiday.txt" animates its entrance

  Scenario: A finished upload fills its progress bar in the good colour
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    Then the upload queue shows "Holiday.txt" as uploaded
    And the progress of "Holiday.txt" is complete in the good colour
    And the status of "Holiday.txt" animates its appearance

  Scenario: A failed upload shows its reason with a fade and an empty progress bar
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads an oversized file "Beach.jpg" together with "Notes.txt" with the Upload button
    Then the upload queue shows "Beach.jpg" as failed with "This file is too large to upload."
    And the status of "Beach.jpg" animates its appearance
    And the progress of "Beach.jpg" is empty

  Scenario: Minimizing the upload panel animates its body closed
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    And Anna minimizes the upload sheet
    Then the upload queue body animates its closing
    And the upload queue body is hidden from assistive technology
    When Anna expands the upload sheet
    Then the upload queue body is visible

  Scenario: Escape minimizes the upload panel and returns focus to its toggle
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    And Anna presses Escape in the upload sheet
    Then the upload sheet is minimized
    And focus returns to the upload sheet toggle

  Scenario: Clearing finished uploads fades the rows and then the panel out
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    Then the upload queue shows "Holiday.txt" as uploaded
    When Anna clears the finished uploads
    Then the floating upload panel animates its closing
    And the floating upload panel is not shown

  Scenario: With reduced motion on, the rows and the panel change without animation
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    Then the upload queue shows "Holiday.txt" as uploaded
    And the upload row of "Holiday.txt" does not animate
    When Anna clears the finished uploads
    Then the floating upload panel is not shown
