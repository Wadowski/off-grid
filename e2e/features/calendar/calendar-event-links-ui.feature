# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: Linked items in the event details

  The event details show the files, folders and calendar events linked to the
  event, on the desktop modal and on the phone-width details page. A linked
  file is listed only while the person can see it, and opening it leads to the
  file details.

  Scenario: I see a linked file in the linked items of an event on the desktop
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees the linked items section listing the file "Plan.pdf"

  Scenario: The linked items section shows on the phone-width details page
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a phone
    Then Anna sees the linked items section at phone width without horizontal scroll

  Scenario: An event without links says that no linked items exist yet
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees "No linked items yet" in the linked items section

  Scenario: A linked file and a linked event are listed in two groups
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has an event "Checkup" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    And Anna has linked the event "Checkup" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees the file "Plan.pdf" under "File" and the event "Checkup" under "Event"

  Scenario: I open a linked file from the event and land on its file details
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    And Anna opens the linked item "Plan.pdf" in the linked items section
    Then Anna sees the file details of "Plan.pdf"

  Scenario: A trashed linked file disappears from the linked items of the event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    And Anna has moved the file "Plan.pdf" to the trash
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees "No linked items yet" in the linked items section

  Scenario: A family member does not see a linked file from a personal drive
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Private.pdf" in her personal drive
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Private.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    And Anna signs out in the browser
    And Ben is signed in
    When Ben opens the event "Dentist" in the details on a desktop
    Then Ben sees the linked items section without the file "Private.pdf"

  Scenario: A family member sees a linked file from the family drive
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Shared.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Shared.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    And Anna signs out in the browser
    And Ben is signed in
    When Ben opens the event "Dentist" in the details on a desktop
    Then Ben sees the linked items section listing the file "Shared.pdf"

  Scenario: I link a file while editing an event on the desktop and see it in the linked items
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the edit form of the event "Dentist" on a desktop
    And Anna links the file "Plan.pdf" to the event "Dentist" with the link item control
    And Anna saves the event in the edit form
    And Anna opens the event "Dentist" in the details again on a desktop
    Then Anna sees the linked items section listing the file "Plan.pdf"

  Scenario: I link a file while editing an event on a phone and see it in the linked items
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the edit form of the event "Dentist" on a phone
    And Anna links the file "Plan.pdf" to the event "Dentist" with the link item control
    And Anna saves the event in the edit form
    And Anna opens the event "Dentist" in the details again on a phone
    Then Anna sees the linked items section listing the file "Plan.pdf"

  Scenario: I link a file while creating an event and see it in the linked items after saving
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has the family calendar of "Home"
    And Anna signs in the browser
    When I open the new event modal from the calendar sidebar on a desktop
    And I choose the calendar "Home calendar" in the new event modal
    And Anna links the file "Plan.pdf" in the new event modal
    And Anna creates the event "Dentist" in the new event modal
    And Anna opens the event "Dentist" from the agenda on a desktop
    Then Anna sees the linked items section listing the file "Plan.pdf"

  @wip
  Scenario: I link another event while creating an event and see it in the linked items after saving
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has an event "Checkup" in a family calendar of "Home"
    And Anna has the family calendar of "Home"
    And Anna signs in the browser
    When I open the new event modal from the calendar sidebar on a desktop
    And I choose the calendar "Home calendar" in the new event modal
    And Anna links the event "Checkup" in the new event modal
    And Anna creates the event "Dentist" in the new event modal
    And Anna opens the event "Dentist" from the agenda on a desktop
    Then Anna sees "Checkup" in the linked items section

  @wip
  Scenario: I link a note while creating an event and see it in the linked items after saving
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has the family calendar of "Home"
    And Anna signs in the browser
    When I open the new event modal from the calendar sidebar on a desktop
    And I choose the calendar "Home calendar" in the new event modal
    And Anna links the note "Trip plan" in the new event modal
    And Anna creates the event "Dentist" in the new event modal
    And Anna opens the event "Dentist" from the agenda on a desktop
    Then Anna sees "Trip plan" in the linked items section

  @wip
  Scenario: I remove a picked event before saving and it is not linked
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has an event "Checkup" in a family calendar of "Home"
    And Anna has the family calendar of "Home"
    And Anna signs in the browser
    When I open the new event modal from the calendar sidebar on a desktop
    And I choose the calendar "Home calendar" in the new event modal
    And Anna links the event "Checkup" in the new event modal
    And Anna removes the linked item "Checkup" in the new event modal
    And Anna creates the event "Dentist" in the new event modal
    And Anna opens the event "Dentist" from the agenda on a desktop
    Then Anna sees "No linked items yet" in the linked items section

  Scenario: The event details show linked items without any add or remove control
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the event "Dentist" in the details on a desktop
    Then Anna sees the linked items section listing the file "Plan.pdf"
    And Anna sees no link item control in the linked items section
    And Anna sees no remove control in the linked items section

  @wip
  Scenario: The edit form of an event shows the link and remove controls
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the edit form of the event "Dentist" on a desktop
    Then Anna sees a link item control in the linked items section
    And Anna sees a remove control in the linked items section

  Scenario: A file that is already linked to the event shows as linked and cannot be chosen again
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    And Anna searches the link item picker for "Plan"
    Then Anna sees the file "Plan.pdf" marked as linked in the picker
    And Anna cannot choose the file "Plan.pdf" in the picker

  Scenario: A file in the trash is not offered in the link item picker
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has a file "Old.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has moved the file "Old.pdf" to the trash
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    And Anna searches the link item picker for ".pdf"
    Then Anna sees the file "Plan.pdf" in the link item picker
    And Anna sees no file "Old.pdf" in the link item picker

  Scenario: A file inside a folder is found by browsing into the folder in the link item picker
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a folder "Trips" with a file "Flight.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    And Anna opens the drive that holds "Trips" in the link item picker
    And Anna opens the folder "Trips" in the link item picker
    And Anna chooses the file "Flight.pdf" in the link item picker
    Then Anna sees the linked items section listing the file "Flight.pdf"

  Scenario: I search for a file by name in the link item picker
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has a folder "Trips" with a file "Flight.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    And Anna searches the link item picker for "Flight"
    Then Anna sees the file "Flight.pdf" in the link item picker
    And Anna sees no file "Plan.pdf" in the link item picker

  Scenario: The link item picker shows a fixed message when the file can no longer be linked
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    And Anna searches the link item picker for "Plan"
    And the file "Plan.pdf" can no longer be linked when Anna chooses it
    And Anna chooses the file "Plan.pdf" in the link item picker
    Then Anna sees the fixed message that the file can no longer be linked without the file name
    And the link item picker stays open

  Scenario: A guest does not see the link item control on an event they were invited to
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal calendar named "Work"
    And Anna has an event "Review" in "Work" from 2026-11-20 10:00 to 11:00 in UTC
    And Anna has invited Ben to the event "Review"
    When Ben opens the event "Review" in the details on a desktop
    Then Ben sees no link item control in the linked items section

  @ui
  Scenario: The linked items section and the link item picker look right on desktop and phone
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    Then the screenshots of the linked items section and the link item picker are captured on desktop and phone

  @wip
  Scenario: The link picker of an event offers the event, note and file types under one control
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    Then Anna sees the link picker types "Event", "Note" and "File"

  @wip
  Scenario: I link a note to an event with the one link control
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Trip plan"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    And Anna chooses the type "Note" in the link picker
    And Anna chooses the note "Trip plan" in the link picker
    And Anna opens the event "Dentist" in the details again on a desktop
    Then Anna sees "Trip plan" in the linked items section

  @wip
  Scenario: The link picker of an event does not offer the event itself
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has an event "Checkup" in a family calendar of "Home"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a desktop
    And Anna chooses the type "Event" in the link picker
    Then Anna sees the event "Checkup" in the link item picker
    And Anna sees no event "Dentist" in the link item picker

  @wip
  Scenario: The link picker of an event opens as a sheet on the phone
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the link item picker from the event "Dentist" in the edit form on a phone
    Then Anna sees the link picker as a sheet within the phone width
