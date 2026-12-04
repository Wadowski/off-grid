# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell @ui
Feature: Animated list items

  A list item that is added after a list has shown appears with a short fade
  and rise. An item that is removed fades out and collapses while the items
  around it move up, and it leaves the screen once the exit has played. The
  data changes at once, so the removed item is gone for assistive technology
  straight away. The first view of a list does not animate. When the focused
  item is removed, focus moves to the next item, or the previous one when the
  removed item was last. With reduced motion turned on, removed items are gone
  at once with no animation.

  @wip
  Scenario: Trashing a file animates its row out and the list updates at once
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a file "Holiday plan.pdf" with the content "Summer plans" in her personal drive
    When Anna opens the files page on a desktop screen
    And the list is watched for rows that animate
    And Anna moves the file "Holiday plan.pdf" to the trash from the files page
    Then "Holiday plan.pdf" is no longer listed for assistive technology
    And the "Holiday plan.pdf" row animates out

  @a11y
  Scenario: Trashing the focused file moves focus to the next file
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a file "Holiday plan.pdf" with the content "Summer plans" in her personal drive
    And Anna has a file "Budget.xlsx" with the content "Costs" in her personal drive
    When Anna opens the files page on a desktop screen
    And Anna focuses "Holiday plan.pdf" and moves it to the trash
    Then the focus is on "Budget.xlsx"

  @a11y
  Scenario: Trashing the last file moves focus to the previous file
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a file "Holiday plan.pdf" with the content "Summer plans" in her personal drive
    And Anna has a file "Budget.xlsx" with the content "Costs" in her personal drive
    When Anna opens the files page on a desktop screen
    And Anna focuses "Budget.xlsx" and moves it to the trash
    Then the focus is on "Holiday plan.pdf"

  @wip
  Scenario: A newly uploaded file animates in
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a file "Holiday plan.pdf" with the content "Summer plans" in her personal drive
    When Anna opens the files page on a desktop screen
    And the list is watched for rows that animate
    And Anna uploads the files "School photo.jpg" with the Upload button
    Then the "School photo.jpg" row animates in

  @wip
  Scenario: Opening a folder does not animate its first view
    Given I am signed in as "Anna Kowalska", a regular member
    And the family has a folder called "Photos" with two files in the shared drive
    When Anna opens the files page on a desktop screen
    And Anna opens the "Photos" folder
    Then the file rows do not animate

  @wip @a11y
  Scenario: Removing a family member moves focus to the next member
    Given I am signed in as "Anna Kowalska", a family administrator
    And the family has members "Ben Kowalski" and "Clara Kowalska"
    When Anna opens the family manager on a desktop screen
    And Anna removes "Ben Kowalski" from the family
    Then "Ben Kowalski" is no longer listed for assistive technology
    And the "Ben Kowalski" row animates out
    And the focus is on "Clara Kowalska"

  @wip
  Scenario: Removing a guest animates the guest row out
    Given I am signed in as "Anna Kowalska", a regular member
    And an event "Sunday lunch" exists with the guest "Ben Kowalski"
    When Anna opens the event "Sunday lunch"
    And Anna removes the guest "Ben Kowalski"
    Then "Ben Kowalski" is no longer listed for assistive technology
    And the "Ben Kowalski" row animates out

  @wip
  Scenario: Removing a reminder animates the reminder row out
    Given I am signed in as "Anna Kowalska", a regular member
    And an event "Sunday lunch" exists with a reminder "1 hour before"
    When Anna opens the event "Sunday lunch"
    And Anna removes the reminder "1 hour before"
    Then the "1 hour before" reminder is no longer listed for assistive technology
    And the "1 hour before" reminder row animates out

  @wip
  Scenario: Ending a device session animates the device row out
    Given I am signed in on a laptop and a phone
    When I open the devices in Settings
    And the list is watched for rows that animate
    And I end the session of the other device
    Then the other device is no longer listed for assistive technology
    And the other device row animates out

  Scenario: A list cross-fades from its loading skeleton to its content
    Given I am signed in on a laptop and a phone
    And the devices load slowly
    When I open the devices page
    Then the devices page shows the device skeleton
    And the list is watched for rows that animate
    When the devices finish loading
    Then the loading skeleton fades out while the device list fades in

  @a11y
  Scenario: With reduced motion on, a removed file is gone at once
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has turned on reduced motion
    And Anna has a file "Holiday plan.pdf" with the content "Summer plans" in her personal drive
    When Anna opens the files page on a desktop screen
    And Anna moves the file "Holiday plan.pdf" to the trash from the files page
    Then "Holiday plan.pdf" is no longer listed for assistive technology
    And the "Holiday plan.pdf" row does not animate
