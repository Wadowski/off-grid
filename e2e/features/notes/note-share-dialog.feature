# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0054 sections 1-3 (one share per person, levels view and edit,
# who can share and who can change a share). API behaviour is covered in
# note-sharing.feature; this feature covers the share dialog in the note editor.

@module:notes @ui
Feature: Sharing a note from the share dialog

  The owner of a note, or any member of the family for a family note, opens the
  share dialog from the note editor. The dialog lists who the note is shared
  with, lets the manager add a person, change a share level and remove a share.
  People who only read or edit a shared note do not see the share controls.

  @screen:notes-share-dialog-desktop
  Scenario: Anna shares a note for viewing from the share dialog on a desktop screen
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    When Anna opens the note "Gift ideas" on a desktop screen
    And Anna opens the share dialog from the note editor
    And Anna searches for people named "Ben"
    And Anna chooses "Ben" in the share dialog
    And Anna clicks the button "Share" in the share dialog
    Then the share dialog lists "Ben" with the access "Can view"

  Scenario: Anna shares a note for editing from the share dialog
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the note "Gift ideas" on a desktop screen
    And Anna opens the share dialog from the note editor
    And Anna searches for people named "Ben"
    And Anna chooses "Ben" in the share dialog
    And Anna chooses "Can edit" as the access level in the share dialog
    And Anna clicks the button "Share" in the share dialog
    Then Ben can edit the note "Gift ideas"

  Scenario: Anna changes a share from viewing to editing in the share dialog
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Anna opens the note "Gift ideas" on a desktop screen
    And Anna opens the share dialog from the note editor
    And Anna changes the access of "Ben" to "Can edit" in the share dialog
    Then Ben can edit the note "Gift ideas"

  Scenario: Anna removes a share in the share dialog
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Anna opens the note "Gift ideas" on a desktop screen
    And Anna opens the share dialog from the note editor
    And Anna removes "Ben" from the share dialog
    Then the share dialog shows "Not shared with anyone yet."

  Scenario: The share dialog shows the family as owner of a family note
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home"
    When Anna opens the note "Weekly menu" on a desktop screen
    And Anna opens the share dialog from the note editor
    Then the share dialog shows the owner "Owned by Home"

  Scenario: A family member shares a family note from the share dialog
    Given I am signed in as "Ben Nowak", a regular member
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    When Ben opens the note "Weekly menu" on a desktop screen
    And Ben opens the share dialog from the note editor
    And Ben searches for people named "Cara"
    And Ben chooses "Cara" in the share dialog
    And Ben clicks the button "Share" in the share dialog
    Then the share dialog lists "Cara" with the access "Can view"

  Scenario: A person already shared with is not offered again
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    And Anna has shared the note "Gift ideas" with Ben for viewing
    When Anna opens the note "Gift ideas" on a desktop screen
    And Anna opens the share dialog from the note editor
    And Anna searches for people named "Ben"
    Then the share dialog does not offer "Ben" again

  Scenario: A search with no match shows that no people were found
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Gift ideas"
    When Anna opens the note "Gift ideas" on a desktop screen
    And Anna opens the share dialog from the note editor
    And Anna searches for people named "Nobody Like This"
    Then the share dialog shows "No people found."

  @screen:notes-share-dialog-mobile
  Scenario: The share dialog opens as a bottom sheet on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    When Anna opens the note "Gift ideas" on a phone screen
    And Anna opens the share dialog from the note editor
    Then the share dialog is shown as a bottom sheet
    When Anna searches for people named "Ben"
    And Anna chooses "Ben" in the share dialog
    And Anna clicks the button "Share" in the share dialog
    Then the share dialog lists "Ben" with the access "Can view"

  @a11y @wip
  Scenario: The share dialog has no accessibility problems on a desktop screen in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    When Anna opens the note "Gift ideas" on a desktop screen
    And Anna opens the share dialog from the note editor
    Then the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme

  @a11y @wip
  Scenario: The share bottom sheet has no accessibility problems on a phone in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal note "Gift ideas"
    When Anna opens the note "Gift ideas" on a phone screen
    And Anna opens the share dialog from the note editor
    Then the share dialog is shown as a bottom sheet
    And the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme

  Scenario: A person who can only edit a shared note sees no share button
    Given I am signed in as "Ben Nowak", a regular member
    And Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has shared the note "Gift ideas" with Ben for editing
    When Ben opens the note "Gift ideas" on a desktop screen
    Then the note editor shows no share button
    And the note editor shows no "Shared" chip
