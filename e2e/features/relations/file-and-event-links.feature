# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:relations
Feature: Links between files, folders and calendar events

  A person who can see a file, a folder and a calendar event can link them
  from either side, and the link is listed on both. A link is hidden while
  the file, or a folder above it, is in the trash, and it never reveals a
  file or folder the person cannot see.

  Scenario: I link a file to an event from the file's Links tab and see it on the event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna links the file "Plan.pdf" to the event "Dentist" from the Links tab of the file details
    Then Anna sees the file "Plan.pdf" in the links of "Dentist"

  Scenario: I link a file from the event's details and see the event in the file's Links list
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna links the file "Plan.pdf" to the event "Dentist" from the linked items of the event details
    Then Anna sees the event "Dentist" in the links of "Plan.pdf"

  @ui @screen:file-links-after-removal
  Scenario: I remove a link from the file's side and the event no longer lists the file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna removes the link between "Plan.pdf" and "Dentist" from the Links tab of the file details
    Then Anna sees no links in the links of "Dentist"
    And Anna sees that the file "Plan.pdf" still exists

  Scenario: I remove a link from the event's side and the file no longer lists the event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna removes the link between "Dentist" and "Plan.pdf" from the details of the event
    Then Anna sees no links in the links of "Plan.pdf"
    And Anna sees that the event "Dentist" still exists

  @wip @ui @screen:file-link-remove-confirmation
  Scenario: Removing a link from the file's side asks for a confirmation first
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna asks to remove the link between "Plan.pdf" and "Dentist" from the Links tab of the file details
    Then Anna is asked to confirm removing the link to "Dentist"
    And Anna sees the file "Plan.pdf" in the links of "Dentist"

  @wip @ui @screen:event-link-remove-confirmation
  Scenario: Removing a link from the event's side asks for a confirmation first
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna asks to remove the link between "Dentist" and "Plan.pdf" from the details of the event
    Then Anna is asked to confirm removing the link to "Plan.pdf"
    And Anna sees the event "Dentist" in the links of "Plan.pdf"

  @wip
  Scenario: I cancel the confirmation and the link stays
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna asks to remove the link between "Plan.pdf" and "Dentist" from the Links tab of the file details
    And Anna cancels the removal of the link
    Then Anna sees the file "Plan.pdf" in the links of "Dentist"
    And the Links tab of the details lists the event "Dentist"

  Scenario: I move a linked file to the trash and its link disappears on both sides
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna moves the file "Plan.pdf" to the trash
    Then Anna sees no links in the links of "Dentist"
    And Anna sees no links in the links of "Plan.pdf"

  Scenario: I restore a linked file from the trash and its link comes back on both sides
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    And Anna has moved the file "Plan.pdf" to the trash
    When Anna restores the file "Plan.pdf" from the trash
    Then Anna sees the file "Plan.pdf" in the links of "Dentist"
    And Anna sees the event "Dentist" in the links of "Plan.pdf"

  Scenario: I move a folder to the trash and the links of files inside it disappear
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a folder "Trips" with a file "Flight.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Flight.pdf" to the event "Dentist"
    When Anna moves the folder "Trips" to the trash
    Then Anna sees no links in the links of "Dentist"

  Scenario: I restore a folder from the trash and the links of files inside it come back
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a folder "Trips" with a file "Flight.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Flight.pdf" to the event "Dentist"
    And Anna has moved the folder "Trips" to the trash
    When Anna restores the folder "Trips" from the trash
    Then Anna sees the file "Flight.pdf" in the links of "Dentist"

  Scenario: I link a folder to an event, move the folder to the trash and the link disappears
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a folder "Trips" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the folder "Trips" to the event "Dentist"
    When Anna moves the folder "Trips" to the trash
    Then Anna sees no links in the links of "Dentist"

  Scenario: I restore a linked folder from the trash and its link comes back
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a folder "Trips" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the folder "Trips" to the event "Dentist"
    And Anna has moved the folder "Trips" to the trash
    When Anna restores the folder "Trips" from the trash
    Then Anna sees the folder "Trips" in the links of "Dentist"

  Scenario: A link to a folder does not show the files inside the folder
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a folder "Trips" with a file "Flight.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna links the folder "Trips" to the event "Dentist"
    Then Anna sees the folder "Trips" in the links of "Dentist"
    And Anna sees no file "Flight.pdf" in the links of "Dentist"

  Scenario: Someone from another family cannot link to my file and is told it cannot be found
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Cara has an event "Party" in a family calendar of her own
    When Cara tries to link the file "Plan.pdf" to her event "Party"
    Then Cara is told the file cannot be found
    And Cara sees no links in the links of "Party"

  Scenario: A guest I invited to my event sees the event but not a linked file from my personal drive
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in her personal drive
    And Anna has a personal calendar named "Work"
    And Anna has an event "Review" in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    And Anna has linked the file "Plan.pdf" to the event "Review"
    And Anna has invited Ben to the event "Review"
    When Ben opens the event "Review"
    Then Ben sees the event "Review"
    And Ben sees no file "Plan.pdf" in the links of "Review"

  Scenario: A guest who is also a family member sees a linked file from the family drive
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has a personal calendar named "Work"
    And Anna has an event "Review" in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    And Anna has linked the file "Plan.pdf" to the event "Review"
    And Anna has invited Ben to the event "Review"
    When Ben opens the event "Review"
    Then Ben sees the file "Plan.pdf" in the links of "Review"
