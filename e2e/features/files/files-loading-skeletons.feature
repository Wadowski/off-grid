# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files @ui
Feature: Loading skeletons on the Files screens

  While a Files screen loads, it shows a placeholder shaped like the content that
  will appear. The toolbar and the navigation stay usable while the content loads.
  When the content arrives, the placeholder is replaced without the screen moving.

  @screen:files-phone-loading
  Scenario: A slow folder on a phone shows phone rows and then the entries
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And the folder contents load slowly
    When Anna opens the Files page on a phone
    Then the Files screen shows a folder loading skeleton
    When the Files requests finish loading
    Then the folder lists "Photos" once it has loaded

  Scenario: The folder area keeps its height when the entries arrive
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos" holding 6 entries
    And the folder contents load slowly
    When Anna opens the folder "Photos" in the browser
    Then the Files screen shows a folder loading skeleton
    When I record the height of the folder area
    And the Files requests finish loading
    Then the folder area keeps the recorded height

  @screen:files-breadcrumbs-loading
  Scenario: The breadcrumb path shows a skeleton while the folder details load and the toolbar stays usable
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And the folder details load slowly
    When Anna opens the folder "Photos" in the browser
    Then the breadcrumb path shows a loading skeleton
    And the Upload button of the Files page is visible
    When the Files requests finish loading
    Then the folder path reads "Personal" and "Photos"

  @screen:files-drives-loading
  Scenario: The drive switcher shows a skeleton while the drives load and then lists the drives
    Given I am signed in as "Anna Kowalska", a regular member
    And the drive list loads slowly
    When Anna opens the Files page in the browser
    Then the drive switcher shows a loading skeleton
    When the Files requests finish loading
    Then the drive switcher lists "Personal"

  @screen:files-drives-page-loading
  Scenario: The drives page on a phone shows a skeleton while the drives load
    Given I am signed in as "Anna Kowalska", a regular member
    And the drive list loads slowly
    When Anna opens the drives page on a phone
    Then the drives page shows a loading skeleton
    When the Files requests finish loading
    Then the drives page lists "Personal"

  @screen:files-trash-loading
  Scenario: A slow trash shows a skeleton and then the trashed items
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a trashed personal-drive file "Old notes.txt"
    And the trash loads slowly
    When Anna opens the trash of her personal drive on a desktop screen
    Then the trash shows a loading skeleton
    When the Files requests finish loading
    Then the trash view lists "Old notes.txt"

  @screen:files-preview-loading @screen-desktop-only
  Scenario: A slow preview shows a skeleton in the dialog and then the image
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive image "Beach.png"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Beach.png"
    And the file content loads slowly
    And Anna previews the file from its details
    Then the preview dialog shows a loading skeleton
    And the Close preview control is usable
    When the Files requests finish loading
    Then the preview dialog shows the image "Beach.png"

  @screen:files-move-dialog-loading @screen-desktop-only
  Scenario: The folders of the move dialog show a skeleton while they load and then the folders
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And Anna has a personal-drive folder "Trips"
    When Anna opens the files page on a desktop screen
    And the folder contents load slowly
    And Anna opens the actions of the folder "Photos"
    And Anna chooses Move
    And Anna expands the drive "Personal" in the move dialog
    Then the move dialog shows a folder loading skeleton
    When the Files requests finish loading
    Then the move dialog lists the folder "Trips"

  @a11y
  Scenario: The loading state of a folder has no serious accessibility violations
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And the folder contents load slowly
    When Anna opens the Files page on a phone
    Then the Files screen shows a folder loading skeleton
    And the page has no serious accessibility violations
