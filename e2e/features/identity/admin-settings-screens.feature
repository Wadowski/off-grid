# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:identity
Feature: Admin settings screens

  The admin of the server manages who can join, helps people who are locked out
  and connects an outgoing mail account, all from the web app. Everyone else is
  sent to the settings page instead.

  @ui @screen:settings-admin
  Scenario: An admin sees Admin settings on the settings page
    Given I am the admin signed in to the web app
    When I open the settings page
    Then the settings page offers "Admin settings"

  @ui
  Scenario: An admin opens Admin settings from the settings page
    Given I am the admin signed in to the web app
    When I open the settings page
    Then the settings page offers "Admin settings"
    When I choose "Admin settings" on the settings page
    Then I am on the admin settings page

  @ui
  Scenario: An admin opens Admin settings from the settings page on a phone
    Given a 390 px wide screen
    And I am the admin signed in to the web app
    When I open the settings page
    Then the settings page offers "Admin settings"
    When I choose "Admin settings" on the settings page
    Then I am on the admin settings page

  @ui @screen:settings-member
  Scenario: A member does not see Admin settings on the settings page
    Given I am a regular member signed in to the web app
    When I open the settings page
    Then the settings page does not offer "Admin settings"

  @ui
  Scenario: A member who opens the admin settings page is sent to the settings page
    Given I am a regular member signed in to the web app
    When I open the admin settings page
    Then I am on the settings page

  @ui
  Scenario: The sidebar account links to settings, not to Admin settings
    Given I am the admin signed in to the web app
    Then the sidebar account links to the settings page

  @ui
  Scenario: Disabling an account
    Given I am the admin signed in to the web app
    And Tom has an active account
    When I disable Tom's account and confirm
    Then Tom is shown as disabled

  @ui
  Scenario: The last active admin cannot be disabled
    Given I am the admin signed in to the web app
    And I am the only active admin
    Then my own account cannot be disabled and the screen explains why

  @ui
  Scenario: Helping someone reset their password
    Given I am the admin signed in to the web app
    And Tom has an active account
    When I choose "Reset password" for Tom
    Then I see a one-time code and what to tell Tom

  @ui
  Scenario: Closing registration
    Given I am the admin signed in to the web app
    When I turn off "Allow people on this network to create an account"
    Then the sign-in page no longer offers "Create an account"

  @ui
  Scenario: Gmail asks only for an email address and an app password
    Given I am the admin signed in to the web app
    When I open the email setup page
    And I choose Gmail
    Then only the email address and app password are asked

  @ui
  Scenario: Sending a test email through the mail server
    Given I am the admin signed in to the web app
    When I open the email setup page
    And I choose Other and fill in the mail catcher server
    And I press "Send test email"
    Then the page says "Test email sent"
    And the test email arrives in the catcher

  @ui
  Scenario: A test email to a server that does not answer explains why
    Given I am the admin signed in to the web app
    When I open the email setup page
    And I choose Other and enter a server that does not answer
    And I press "Send test email"
    Then the page says "The mail server could not be reached. Check the server address and port."

  @ui
  Scenario: Password never shown
    Given I am the admin signed in to the web app
    And email is connected
    When I open the email setup page
    Then the saved password is not visible anywhere on the page

  @ui @screen:admin-update-available
  Scenario: The admin sees the running and latest version
    Given I am the admin signed in to the web app
    And a newer version is available
    When I open the admin settings page
    Then the page shows the running version and the latest version

  @ui @screen:admin-update-up-to-date
  Scenario: Update system is off when the system is up to date
    Given I am the admin signed in to the web app
    And the system is up to date
    When I open the admin settings page
    Then "Update system" is disabled
    And the page says "You are up to date"

  @ui @screen:admin-update-confirm
  Scenario: Updating asks for confirmation first
    Given I am the admin signed in to the web app
    And a newer version is available
    When I open the admin settings page
    And I press "Update system"
    Then the confirmation says the database is backed up and a failed update rolls back

  @ui @screen:admin-update-rolled-back
  Scenario: A failed update explains that the system went back
    Given I am the admin signed in to the web app
    And the last update rolled back
    When I open the admin settings page
    Then the page says "The update failed and the system went back to the previous version."

  @ui @screen:admin-update-nightly
  Scenario: Automatic nightly updates are off until the admin turns them on
    Given I am the admin signed in to the web app
    And the system is up to date
    When I open the admin settings page
    Then "Update automatically every night" is off
    When I turn on "Update automatically every night"
    Then "Update automatically every night" is on
