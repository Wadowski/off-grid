# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui @motion
Feature: Toast notifications

  A short message appears at the edge of the screen after an action finishes.
  Moving a file to the trash offers Undo, an upload that finishes or fails says so,
  and a toast leaves by itself after a while, or at once when Anna dismisses it.
  Anna can reach and dismiss a toast with the keyboard, and screen readers hear
  the message without Anna moving focus.

  @screen:toast-trash-undo
  Scenario: Moving a file to the trash confirms it with an Undo action
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    Then Anna sees a notification that "Insurance policy.txt" was moved to the trash with an Undo action

  Scenario: Anna undoes moving a file to the trash
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    And Anna chooses Undo in the notification
    Then the file "Insurance policy.txt" is listed in the folder again
    And Anna sees a notification that "Insurance policy.txt" was restored

  Scenario: A notification leaves by itself after a while
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    And Anna does not interact with the notification
    Then the notification is gone

  Scenario: Hovering a notification keeps it on screen
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    And Anna points at the notification until its normal time has passed
    Then the notification is still on screen
    When Anna moves the pointer away from the notification
    Then the notification is gone

  Scenario: Escape on a focused notification dismisses it and returns focus to the page
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    And Anna moves focus into the notification with the keyboard
    And Anna presses Escape
    Then the notification is gone
    And the main content of the page has focus

  Scenario: Anna dismisses a notification with its close control
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    And Anna chooses the close control of the notification
    Then the notification is gone

  Scenario: A fourth notification pushes out the oldest one
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    And Anna has a personal-drive file "Passport scan.txt"
    And Anna has a personal-drive file "Tax return.txt"
    And Anna has a personal-drive file "Receipt.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    And Anna moves the file "Passport scan.txt" to the trash from the files page
    And Anna moves the file "Tax return.txt" to the trash from the files page
    And Anna moves the file "Receipt.txt" to the trash from the files page
    Then Anna sees 3 notifications
    And the notification that "Insurance policy.txt" was moved to the trash is gone

  @screen:toast-upload-done
  Scenario: A finished upload confirms with a notification
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    Then Anna sees a notification that "Holiday.txt" was uploaded

  @screen:toast-upload-failed
  Scenario: A failed upload shows an error notification with the reason
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads an oversized file "Large video.mp4" together with "Holiday.txt" with the Upload button
    Then Anna sees an error notification that "Large video.mp4" could not be uploaded with the reason "This file is too large to upload."

  @a11y
  Scenario: A success notification is announced politely
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads the files "Holiday.txt" with the Upload button
    Then the notification is announced in a polite status region

  @a11y
  Scenario: An error notification is announced assertively
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens her personal drive in the browser
    And Anna uploads an oversized file "Large video.mp4" together with "Holiday.txt" with the Upload button
    Then the error notification is announced in an alert region

  Scenario: With reduced motion on, a notification appears without a slide
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Insurance policy.txt" to the trash from the files page
    Then the notification does not animate
