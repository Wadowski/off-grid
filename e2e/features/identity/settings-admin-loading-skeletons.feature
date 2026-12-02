# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:identity @ui @wip
Feature: Loading skeletons on the settings and admin screens

  While the devices, the running version, the admin page, the update status and
  the mail settings load, each screen shows placeholders shaped like the content
  that will appear. The page does not move when the content arrives, and a
  failed load can be tried again.

  @screen:settings-devices-loading
  Scenario: Slow devices show skeleton rows, then the devices without moving the page
    Given I am a regular member signed in to the web app
    And the devices load slowly
    When I open the devices page
    Then the devices page shows the device skeleton
    When I record the position of the devices heading
    And the devices finish loading
    Then the devices list shows this device
    And the devices heading has not moved

  Scenario: Slow version shows a version skeleton, then the version
    Given I am a regular member signed in to the web app
    And the version loads slowly
    When I open the settings page
    Then the settings page shows the version skeleton
    When the version finishes loading
    Then the settings page shows the running version

  @screen:admin-loading
  Scenario: A slow admin page shows a skeleton, then the sections
    Given I am the admin signed in to the web app
    And the admin page loads slowly
    When I open the admin settings page
    Then the admin page shows the admin skeleton
    When the admin page finishes loading
    Then I see the admin registration, people, mail and update sections

  Scenario: A slow update status shows the update skeleton, then the update section
    Given I am the admin signed in to the web app
    And the update status loads slowly
    When I open the admin settings page
    Then the admin page shows the update skeleton
    When the update status finishes loading
    Then the update section shows the running version

  @screen:admin-email-loading
  Scenario: Slow mail settings show a skeleton with the labels kept, then the form
    Given I am the admin signed in to the web app
    And the mail settings load slowly
    When I open the admin email settings page
    Then the admin email page shows the skeleton with the field labels
    When the mail settings finish loading
    Then I see the admin email form

  Scenario: A failed admin load shows the error and a try again that loads the page
    Given I am the admin signed in to the web app
    And the admin page fails to load once and then loads slowly
    When I open the admin settings page
    Then I see the message "Admin settings could not be loaded. Try again."
    When I choose Try again
    Then the admin page shows the admin skeleton

  Scenario: The Apps page shows no loading text
    Given I am a regular member signed in to the web app
    When I open the apps page
    Then I do not see any loading text on the apps page
    And the apps page shows no skeleton
