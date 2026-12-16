# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0054 section 4 (a share is removed when the note is moved or
# deleted, with no notice) and section 5 (a note that is not visible is not
# found). ADR 0061 (ephemeral live signal for a removed share).

@module:notes @ui
Feature: Notes shared with me

  The collections rail on the desktop and the Folders screen on the phone list the
  notes that other people shared with the person, grouped by the person who shared
  them. A shared note opens read-only unless the share allows editing. The list
  updates without a reload when a share is added or removed.

  @screen:notes-desktop-shared
  Scenario: The rail lists shared notes grouped by the person who shared them
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    And Cara has shared the personal note "Garden plan" with Ben for viewing
    When Ben opens the notes page on a desktop screen
    Then the "Shared with me" section shows 2 notes
    And the "Shared with me" section lists "Gift ideas" under Anna
    And the "Shared with me" section lists "Garden plan" under Cara

  @screen:notes-shared-readonly
  Scenario: A note shared for viewing opens read-only with the View only label
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    When Ben opens the shared note "Gift ideas" on a desktop screen
    Then the note reader shows the label "View only"
    And the note reader has no editable controls

  Scenario: A note shared for editing shows the Can edit label
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for editing
    When Ben opens the shared note "Gift ideas" on a desktop screen
    Then the note reader shows the label "Can edit"

  Scenario: Selecting a shared note in the rail opens it and marks it as current
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    When Ben opens the notes page on a desktop screen
    And Ben selects the shared note "Gift ideas" in the rail
    Then the rail marks "Gift ideas" as the current note
    And the note reader shows the note "Gift ideas"

  Scenario: A share added while the page is open appears without a reload
    Given Ben is signed in to the web app
    And Anna has written the personal note "Gift ideas"
    And Ben has the notes page open on a desktop screen
    When Anna shares the personal note "Gift ideas" with Ben for viewing
    Then the "Shared with me" section lists "Gift ideas" under Anna

  Scenario: A share removed while the page is open disappears without a reload
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    And Ben has the notes page open on a desktop screen
    When Anna removes the share of "Gift ideas" from Ben
    Then the "Shared with me" section no longer lists "Gift ideas"

  Scenario: A share removed while the live stream was cut disappears when the person returns
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    And Ben's live stream is cut
    And Ben has the notes page open on a desktop screen
    When Anna removes the share of "Gift ideas" from Ben
    And Ben returns to the notes page
    Then the "Shared with me" section no longer lists "Gift ideas"

  Scenario: An open note that is no longer shared says so
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    And Ben has the shared note "Gift ideas" open on a desktop screen
    When Anna removes the share of "Gift ideas" from Ben
    Then the note reader shows "This note is no longer shared with you."

  Scenario: A shared note is not listed under the personal notes of the person who received it
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    When Ben opens the notes page on a desktop screen
    Then the personal section does not list "Gift ideas"

  Scenario: A person with no shared notes sees the empty line
    Given Ben is signed in to the web app
    When Ben opens the notes page on a desktop screen
    Then the "Shared with me" section shows the empty state "Nothing shared with you yet" with the helper "Notes shared with you will appear here."

  @screen:notes-desktop-shared-loading
  Scenario: The shared section shows a loading skeleton, then the shared notes
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    And the shared notes load slowly
    When Ben opens the notes page on a desktop screen
    Then the "Shared with me" section shows a loading skeleton
    When the notes requests finish loading
    Then the "Shared with me" section lists "Gift ideas" under Anna

  Scenario: A failed shared notes load shows an error and Retry loads the notes
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    And the shared notes fail to load until Ben retries
    When Ben opens the notes page on a desktop screen
    Then the "Shared with me" section shows the error "Could not load shared notes"
    When Ben selects Retry in the "Shared with me" section
    Then the "Shared with me" section lists "Gift ideas" under Anna

  @a11y
  Scenario: The shared section can be used with the keyboard only
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    When Ben opens the notes page on a desktop screen
    And Ben moves through the collections rail with the keyboard to the shared note "Gift ideas"
    And Ben opens the focused shared note with the keyboard
    Then the note reader shows the note "Gift ideas"

  @screen:notes-mobile-shared
  Scenario: The Folders screen lists one row per person who shared notes
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    And Anna has shared the personal note "Shopping" with Ben for viewing
    When Ben opens the notes page on a phone
    Then the Folders screen lists Anna under "Shared with me" with a count of 2
    And the Folders screen lists the note titles "Gift ideas" and "Shopping" under Anna

  @screen:notes-mobile-shared-list
  Scenario: Opening a sharer lists the notes that person shared
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    When Ben opens the notes page on a phone
    And Ben opens the shared notes of Anna on the Folders screen
    Then the shared notes list shows the note "Gift ideas"

  Scenario: Opening a shared note on the phone shows it read-only
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    When Ben opens the notes page on a phone
    And Ben opens the shared notes of Anna on the Folders screen
    And Ben opens the shared note "Gift ideas" from the list
    Then the note reader shows the label "View only"

  @screen:notes-mobile-shared-empty
  Scenario: The Folders screen shows the empty line when nothing is shared
    Given Ben is signed in to the web app
    When Ben opens the notes page on a phone
    Then the Folders screen shows the empty state "Nothing shared with you yet" with the helper "Notes shared with you will appear here." under "Shared with me"

  @a11y
  Scenario: The shared notes have no accessibility violations in light and dark themes
    Given Ben is signed in to the web app
    And Anna has shared the personal note "Gift ideas" with Ben for viewing
    When Ben opens the notes page on a desktop screen in the light theme
    Then the notes page has no accessibility violations
    When Ben opens the notes page on a desktop screen in the dark theme
    Then the notes page has no accessibility violations
