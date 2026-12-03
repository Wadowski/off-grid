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

  @screen:files-file-details-phone-loading
  Scenario: A slow file details page on a phone shows a skeleton and then the details
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    And the folder details load slowly
    When Anna opens the details page of "Insurance policy.txt" on a phone
    Then the file details page shows a loading skeleton
    When the Files requests finish loading
    Then Anna sees the details of "Insurance policy.txt" with type, size, location, modified, created and version

  @screen:files-file-details-loading @screen-desktop-only
  Scenario: A slow file details page on a desktop screen shows a skeleton and then the details
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    And the folder details load slowly
    When Anna opens the details page of "Insurance policy.txt" on a desktop screen
    Then the file details page shows a loading skeleton
    When the Files requests finish loading
    Then Anna sees the details of "Insurance policy.txt" with type, size, location, modified, created and version

  @screen:files-details-panel-loading @screen-desktop-only
  Scenario: A slow details panel beside the table shows a skeleton and then the details
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    And the folder details load slowly
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    Then the file details panel shows a loading skeleton
    When the Files requests finish loading
    Then the file details panel shows the name "Insurance policy.txt"

  @screen:files-versions-loading @screen-desktop-only
  Scenario: A slow versions list shows a skeleton and then the versions
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    And the file versions load slowly
    When Anna opens the details page of "Insurance policy.txt" on a desktop screen
    Then the versions section shows a loading skeleton
    When the Files requests finish loading
    Then the versions section lists the versions

  @screen:files-activity-loading @screen-desktop-only
  Scenario: A slow activity list shows a skeleton and then the activity
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    And the file versions load slowly
    When Anna opens the details page of "Insurance policy.txt" on a desktop screen
    And Anna opens the Activity tab
    Then the activity list shows a loading skeleton
    When the Files requests finish loading
    Then the activity list shows the entries

  @screen:files-access-loading
  Scenario: A slow access list shows a skeleton and then the people who can see the file
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna is a member of the family "Kowalski" with a family drive
    And Ben becomes a member of the family "Kowalski"
    And Ben has uploaded the file "Holiday plan.pdf" to the family drive of "Kowalski"
    And the family members load slowly
    When Anna opens the details page of "Holiday plan.pdf" in the family drive of "Kowalski" on a phone
    Then the access list shows a loading skeleton
    When the Files requests finish loading
    Then the access list shows the people who can see the file

  @a11y
  Scenario: The loading state of a folder has no serious accessibility violations
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And the folder contents load slowly
    When Anna opens the Files page on a phone
    Then the Files screen shows a folder loading skeleton
    And the page has no serious accessibility violations
