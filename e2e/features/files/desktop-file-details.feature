# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files @ui
Feature: File details panel on the desktop Files page

  On a desktop screen selecting a file row opens a details panel beside the
  table. The panel shows the name, type, size, modified and created dates and
  the location of the file. The panel has three tabs in this order: Details,
  Links and Activity. Details shows the file properties and its versions, Links
  shows the links to the file and Activity lists its versions, newest first.
  While the panel is open it takes the place of the drive switcher on the right,
  and the table keeps all its columns. Selecting another file replaces the
  details but keeps the tab that is selected, and closing the panel clears the
  selection and brings the drive switcher back.

  @screen:files-desktop-file-details
  Scenario: Selecting a file shows its details
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    Then the file details panel shows the name "Insurance policy.txt"
    And the file details panel shows the type "Document"
    And the file details panel shows a size, a modified date and a created date
    And the file details panel shows the location "Personal"
    And the file details panel is on the right of the table
    And the file details panel replaces the drive switcher
    And the table fits its width without a horizontal scroll

  Scenario: Selecting another file replaces the details
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Alpha.txt"
    And Anna has a personal-drive file "Zulu.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Alpha.txt"
    And Anna selects the table row "Zulu.txt"
    Then the file details panel shows the name "Zulu.txt"
    And the table row "Zulu.txt" is selected

  Scenario: The location shows the folder path of a file in a nested folder
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And Anna has a personal-drive file "Holiday.txt" in the folder "Photos"
    When Anna opens the files page on a desktop screen
    And Anna opens the folder "Photos" from the table
    And Anna selects the table row "Holiday.txt"
    Then the file details panel shows the location "Personal › Photos"

  Scenario: The location of a file in a family drive starts with the family drive name
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a family "Home" with a file "Menu.txt" with the content "Weekly menu"
    When Anna opens the family drive "Home" on a desktop screen
    And Anna selects the table row "Menu.txt"
    Then the file details panel shows the location "Home"

  Scenario: Closing the panel clears the selection
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    And Anna closes the file details panel
    Then the file details panel is not shown
    And the table row "Insurance policy.txt" is not selected
    And the table takes the full width
    And the drive switcher is shown again

  Scenario: Opening a folder closes the panel
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive folder "Photos"
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    And Anna opens the folder "Photos" from the table
    Then the file details panel is not shown

  Scenario: The panel shows the Details, Links and Activity tabs in that order
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    Then the file details panel shows the tabs "Details", "Links" and "Activity" in that order

  @screen:files-desktop-file-activity
  Scenario: The Activity tab lists the versions, newest first, with who saved each
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna is a member of the family "Kowalski" with a family drive
    And Ben becomes a member of the family "Kowalski"
    And Ben has uploaded the file "Holiday plan.pdf" to the family drive of "Kowalski"
    And Ben has saved a new version of "Holiday plan.pdf" in the family drive of "Kowalski"
    When Anna opens the family drive "Kowalski" on a desktop screen
    And Anna selects the table row "Holiday plan.pdf"
    And Anna opens the Activity tab
    Then the Activity list reads "Ben saved version 2" then "Ben added the file"

  @screen:files-desktop-file-links
  Scenario: The Links tab shows that there are no linked items yet
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    And Anna opens the Links tab
    Then the Links tab shows the empty message "No linked items yet"
    And the Links tab shows no count

  @wip
  @screen:files-desktop-file-links-list
  Scenario: The Links tab lists the calendar events linked to the file
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a file "Plan.pdf" in the family drive of "Kowalski"
    And Anna has an event "Dentist" in a family calendar of "Kowalski"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the family drive "Kowalski" on a desktop screen
    And Anna selects the table row "Plan.pdf"
    And Anna opens the Links tab
    Then the Links tab lists the event "Dentist"
    And the Links tab shows the count 1

  @wip
  Scenario: Opening a linked event from the Links tab shows its details
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a file "Plan.pdf" in the family drive of "Kowalski"
    And Anna has an event "Dentist" in a family calendar of "Kowalski"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the family drive "Kowalski" on a desktop screen
    And Anna selects the table row "Plan.pdf"
    And Anna opens the Links tab
    And Anna opens the linked event "Dentist"
    Then the event details of "Dentist" are shown

  @wip
  Scenario: Closing a linked event returns to the file on its Links tab
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Kowalski"
    And Anna has a file "Plan.pdf" in the family drive of "Kowalski"
    And Anna has an event "Dentist" in a family calendar of "Kowalski"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the family drive "Kowalski" on a desktop screen
    And Anna selects the table row "Plan.pdf"
    And Anna opens the Links tab
    And Anna opens the linked event "Dentist"
    And Anna closes the event details
    Then the file details panel shows the name "Plan.pdf"

  @screen:files-desktop-link-picker
  Scenario: The Links tab opens a picker with the events I can see
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the Links tab of "Plan.pdf" in the files table on a desktop screen
    And Anna opens the link picker
    Then the link picker lists the event "Dentist"

  @a11y
  Scenario: The link picker has no serious accessibility violations
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the Links tab of "Plan.pdf" in the files table on a desktop screen
    And Anna opens the link picker
    Then the page has no serious accessibility violations

  @screen:files-desktop-file-links-linked
  Scenario: I link an event from the picker and it shows in the Links tab
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    When Anna opens the Links tab of "Plan.pdf" in the files table on a desktop screen
    And Anna opens the link picker
    And Anna chooses the event "Dentist" in the link picker
    Then the Links tab lists the event "Dentist"
    And the Links tab shows the count 1

  Scenario: The picker shows an event that is already linked as linked
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has linked the file "Plan.pdf" to the event "Dentist"
    When Anna opens the Links tab of "Plan.pdf" in the files table on a desktop screen
    And Anna opens the link picker
    Then the link picker shows the event "Dentist" as linked

  Scenario: A search in the picker narrows the list of events
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Anna has an event "Team lunch" in a family calendar of "Home"
    When Anna opens the Links tab of "Plan.pdf" in the files table on a desktop screen
    And Anna opens the link picker
    And Anna searches the link picker for "lunch"
    Then the link picker lists the event "Team lunch"
    And the link picker does not list the event "Dentist"

  Scenario: The picker does not list an event of another person that I cannot see
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a file "Plan.pdf" in the family drive of "Home"
    And Anna has an event "Dentist" in a family calendar of "Home"
    And Ben has a personal calendar named "Work"
    And Ben has an event "Private review" in "Work" from 2099-01-10 10:00 to 11:00 in UTC
    When Anna opens the Links tab of "Plan.pdf" in the files table on a desktop screen
    And Anna opens the link picker
    Then the link picker lists the event "Dentist"
    And the link picker does not list the event "Private review"

  Scenario: Selecting another file keeps the current tab
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Alpha.txt"
    And Anna has a personal-drive file "Zulu.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Alpha.txt"
    And Anna opens the Links tab
    And Anna selects the table row "Zulu.txt"
    Then the file details panel shows the name "Zulu.txt"
    And the Links tab is selected

  Scenario: The Details tab shows the versions and no link sections
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    Then the file details panel shows the versions and no link sections

  @a11y
  Scenario: The details panel has no serious accessibility violations and Escape closes it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal-drive file "Insurance policy.txt"
    When Anna opens the files page on a desktop screen
    And Anna selects the table row "Insurance policy.txt"
    Then the page has no serious accessibility violations
    When Anna presses Escape in the file details panel
    Then the file details panel is not shown
    And the table row "Insurance policy.txt" has the keyboard focus
