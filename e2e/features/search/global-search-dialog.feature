# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:shell
Feature: Global search dialog

  One search box finds events, notes, files and lists the signed-in person may see.
  Results are grouped by type. Choosing a result opens it. Everything here is
  reached by keyboard and by touch.

  @smoke @ui
  Scenario: Anna opens search with Ctrl+K on desktop
    Given I am signed in as "Anna Kowalska", a regular member
    When I press Ctrl+K
    Then the search dialog opens with the search field focused

  @ui
  Scenario: Anna opens search with Cmd+K on desktop
    Given I am signed in as "Anna Kowalska", a regular member
    When I press Cmd+K
    Then the search dialog opens with the search field focused

  @ui
  Scenario: Anna opens search from the search icon on mobile
    Given I am signed in as "Anna Kowalska" on a phone
    When I tap the search icon in the header
    Then the search opens as a full-height sheet with the search field focused

  @ui
  Scenario: Anna sees a hint before she types anything
    Given I am signed in as "Anna Kowalska", a regular member
    When I open the search dialog
    Then I see a hint that says what I can search for
    And I see no results

  @smoke
  Scenario: One query finds matching events and files
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Dentist visit" next week
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    Then I see a group "Events" with "Dentist visit"
    And I see a group "Files" with "dentist-invoice.pdf"

  Scenario: Each group shows at most five results
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has 8 events that match "budget" next week
    When I search for "budget"
    Then the "Events" group shows 5 results
    And the "Events" group offers to show more

  Scenario: A group with more results than it shows says so
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has 8 events that match "budget" next week
    When I search for "budget"
    Then the "Events" group count reads "5+"

  Scenario: A type tab shows up to twenty-five results of that type
    Given I am signed in as "Anna Kowalska", a regular member
    And I have 30 files that match "budget"
    When I search for "budget"
    And I choose the "Files" tab
    Then I see 25 files

  Scenario: Switching type tabs does not search again
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Budget review" next week
    And I have a file named "budget.xlsx"
    When I search for "budget"
    And I choose the "Files" tab
    Then I see "budget.xlsx" without a new search being sent

  Scenario: Past events appear after upcoming events
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Team lunch" last week
    And my family has an event "Team lunch review" next week
    When I search for "team lunch"
    Then "Team lunch review" is listed before "Team lunch"

  Scenario: A folder matching the query is a result
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a folder named "Tax 2026" in "Documents"
    When I search for "tax"
    Then I see a folder result "Tax 2026" with the path "Documents"

  Scenario: Choosing a folder result opens that folder
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a folder named "Tax 2026" in "Documents"
    When I search for "tax"
    And I choose the folder result "Tax 2026"
    Then the Files screen shows the folder "Tax 2026"

  Scenario: Choosing a file result opens that file
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    And I choose the file result "dentist-invoice.pdf"
    Then the file "dentist-invoice.pdf" opens

  Scenario: Choosing an event result opens the event over the current page
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Dentist visit" next week
    And I am on the family calendar
    When I search for "dentist"
    And I choose the event result "Dentist visit"
    Then the details of "Dentist visit" open over the calendar

  Scenario: Choosing a note result opens that note
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a note titled "Dentist questions"
    When I search for "dentist"
    And I choose the note result "Dentist questions"
    Then the note "Dentist questions" opens

  Scenario: A note matching the query is a result
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a note titled "Dentist questions"
    When I search for "dentist"
    Then I see a group "Notes" with "Dentist questions"

  Scenario: A query with no matches shows an empty state
    Given I am signed in as "Anna Kowalska", a regular member
    When I search for "nothing like this exists"
    Then I see that nothing matches my search
    And I see no result groups

  Scenario: One failing source does not hide the others
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Dentist visit" next week
    And the files search is unavailable
    When I search for "dentist"
    Then the "Files" group shows an error
    And the "Events" group shows "Dentist visit"

  Scenario: Anna retries a group that failed
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a file named "dentist-invoice.pdf"
    And the files search is unavailable
    When I search for "dentist"
    And the files search becomes available
    And I choose "Retry" in the "Files" group
    Then the "Files" group shows "dentist-invoice.pdf"

  Scenario: Anna sees a loading placeholder while results arrive
    Given I am signed in as "Anna Kowalska", a regular member
    And the events search is slow
    When I search for "dentist"
    Then I see a loading placeholder in the "Events" group

  Scenario: Anna moves through results with the arrow keys
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Dentist visit" next week
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    And I press the down arrow key once
    Then "dentist-invoice.pdf" is highlighted

  @a11y
  Scenario: Anna switches type tabs with the arrow keys
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    And I move focus to the type tabs
    And I press the right arrow key twice
    Then the "Notes" tab is selected

  Scenario: Anna opens the highlighted result with Enter
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    And I press Enter to open the highlighted search result
    Then the file "dentist-invoice.pdf" opens

  @a11y @ui
  Scenario: Anna closes search with Escape
    Given I am signed in as "Anna Kowalska", a regular member
    When I open the search dialog
    And I press Escape
    Then the search dialog closes

  @a11y
  Scenario: Search is announced as a combobox with a listbox of results
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    Then the search field is announced as a combobox
    And the results are announced as a listbox

  Scenario: Anna closes the mobile sheet with its close button
    Given I am signed in as "Anna Kowalska" on a phone
    And I have opened the search sheet
    When I tap the close button
    Then the search sheet closes

  @ui
  Scenario: Anna opens search from the header field on desktop
    Given I am signed in as "Anna Kowalska", a regular member
    When I click the search field in the header
    Then the search dialog opens with the search field focused

  @ui
  Scenario: Anna closes search by pressing Ctrl+K again
    Given I am signed in as "Anna Kowalska", a regular member
    And I have opened the search dialog
    When I press Ctrl+K
    Then the search dialog closes

  @ui
  Scenario: Anna closes search by clicking outside the dialog
    Given I am signed in as "Anna Kowalska", a regular member
    And I have opened the search dialog
    When I click outside the search dialog
    Then the search dialog closes

  @a11y @ui
  Scenario: Focus returns to the header search field after closing
    Given I am signed in as "Anna Kowalska", a regular member
    And I have opened the search dialog from the header field
    When I press Escape
    Then the header search field has focus

  Scenario: Search covers every family Anna belongs to
    Given I am signed in as "Anna Kowalska", a regular member
    And I am a member of the family "Kowalski" and the family "Nowak"
    And my family "Nowak" has an event "Dentist visit" next week
    When I search for "dentist"
    Then I see a group "Events" with "Dentist visit"

  Scenario: Anna does not see a note she has no access to
    Given I am signed in as "Anna Kowalska", a regular member
    And "Piotr Nowak" has a private note titled "Dentist questions"
    When I search for "dentist"
    Then I see no result "Dentist questions"

  Scenario: Anna does not see a file she has no access to
    Given I am signed in as "Anna Kowalska", a regular member
    And "Piotr Nowak" has a file named "dentist-invoice.pdf" in a drive Anna cannot use
    When I search for "dentist"
    Then I see no result "dentist-invoice.pdf"

  Scenario: Anna does not see an event from a family she does not belong to
    Given I am signed in as "Anna Kowalska", a regular member
    And "Cara Lis" has an event "Dentist visit" next week in a family Anna does not belong to
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    Then I see a group "Files" with "dentist-invoice.pdf"
    And I see no result "Dentist visit"

  Scenario: Anna does not see a folder she has no access to
    Given I am signed in as "Anna Kowalska", a regular member
    And "Piotr Nowak" has a folder named "Tax 2026" in a drive Anna cannot use
    And I have a folder named "Tax Returns" in "Documents"
    When I search for "tax"
    Then I see a folder result "Tax Returns" with the path "Documents"
    And I see no result "Tax 2026"

  @a11y
  Scenario: Anna sees no accessibility violations in the open search dialog
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Dentist visit" next week
    And I have a file named "dentist-invoice.pdf"
    When I search for "dentist"
    Then I see a group "Events" with "Dentist visit"
    And the open search dialog has no accessibility violations

  @a11y
  Scenario: Anna sees no accessibility violations on the phone search sheet
    Given I am signed in as "Anna Kowalska" on a phone
    And my family has an event "Dentist visit" next week
    And I have a file named "dentist-invoice.pdf"
    And I have opened the search sheet
    When I search for "dentist"
    Then I see a group "Events" with "Dentist visit"
    And the open search dialog has no accessibility violations

  Scenario: Anna does not see a file in the trash
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a file named "dentist-invoice.pdf" in the trash
    When I search for "dentist"
    Then I see no result "dentist-invoice.pdf"

  Scenario: Anna does not see a folder in the trash
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a folder named "Tax 2026" in the trash
    When I search for "tax"
    Then I see no result "Tax 2026"

  Scenario: Anna does not see a file inside a folder in the trash
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a file named "tax-return.pdf" inside "Tax 2026"
    And I have a folder named "Tax 2026" in the trash
    When I search for "tax"
    Then I see no result "tax-return.pdf"

  Scenario: Anna does not see an archived note
    Given I am signed in as "Anna Kowalska", a regular member
    And I have an archived note titled "Dentist questions"
    When I search for "dentist"
    Then I see no result "Dentist questions"

  @wip
  Scenario: One query finds matching lists and list items in a Lists group
    Given I am signed in as "Anna Kowalska", a regular member
    And I have a personal shopping list "Groceries" with the item "Oat milk"
    When I search for "oat"
    Then I see a group "Lists" with "Oat milk"
    And I see the result "Oat milk" with the caption "Groceries · Shopping"

  @wip
  Scenario: The Lists tab shows only lists
    Given I am signed in as "Anna Kowalska", a regular member
    And my family has an event "Dentist visit" next week
    And I have a personal shopping list "Dentist supplies" with the item "Gauze"
    When I search for "dentist"
    And I open the "Lists" tab
    Then I see a group "Lists" with "Dentist supplies"
    And I see no group "Events"
