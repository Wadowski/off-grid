# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:files @ui
Feature: Files isolation in the web app

  A person sees only the drives they may use in the Files sidebar, and a
  direct address to a drive, folder, file or trash they may not use shows the
  not found view. A personal drive belongs to one person, a family drive to
  the members of its family, and anybody else sees nothing of either.

  Scenario: Ben does not see the personal drive of Anna or open it by its address
    Given a new person Anna signs up
    And Anna has a file "Tax return.pdf" in her personal drive
    And a new person Ben signs up
    And Ben creates a family of their own named "Ben Home"
    When I sign in as the family member "Ben"
    And I open the Files page in the browser
    Then the drive sidebar lists the drives "Personal" and "Ben Home"
    When I open the personal drive of "Anna" at its address
    Then the page shows the not found view

  Scenario: A family member sees the family drive and its contents
    Given a new person Anna signs up
    And a new family named "The Smiths" is created by Anna
    And Anna has a folder "Plans" in the family drive of "The Smiths"
    And Anna has a file "Plan.txt" in the family drive of "The Smiths"
    And a new person Ben signs up
    And Ben is a member of "The Smiths"
    When I sign in as the family member "Ben"
    And I open the Files page in the browser
    And I choose the drive "The Smiths" in the sidebar
    Then the drive sidebar lists the drives "Personal" and "The Smiths"
    And the folder list shows "Plans"
    And the folder list shows "Plan.txt"

  Scenario: Personal files of a family member are not listed in the family drive
    Given a new person Anna signs up
    And a new family named "The Smiths" is created by Anna
    And Anna has a file "Tax return.pdf" in her personal drive
    And Anna has a file "Plan.txt" in the family drive of "The Smiths"
    And a new person Ben signs up
    And Ben is a member of "The Smiths"
    When I sign in as the family member "Ben"
    And I open the Files page in the browser
    And I choose the drive "The Smiths" in the sidebar
    Then the folder list shows "Plan.txt"
    And the folder list does not show "Tax return.pdf"

  Scenario: A person outside the family sees nothing of the family drive
    Given a new person Anna signs up
    And a new family named "The Smiths" is created by Anna
    And Anna has a folder "Plans" in the family drive of "The Smiths"
    And Anna has a file "Plan.txt" in the family drive of "The Smiths"
    And Anna has a file "Old plan.txt" in the family drive of "The Smiths"
    And Anna moves the file "Old plan.txt" to the trash
    And a new person Chris signs up
    And Chris creates a family of their own named "Chris Home"
    When I sign in as the family member "Chris"
    And I open the Files page in the browser
    Then the drive sidebar lists the drives "Personal" and "Chris Home"
    When I open the family drive "The Smiths" at its address
    Then the page shows the not found view
    When I open the file "Plan.txt" of the family drive "The Smiths" at its address
    Then the page shows the not found view
    When I open the trash of the family drive "The Smiths" at its address
    Then the trash does not list "Old plan.txt"
    When I open the folder "Plans" of the family drive "The Smiths" at its address
    Then the page shows the not found view

  Scenario: A member who leaves the family loses the family drive
    Given a new person Anna signs up
    And a new family named "The Smiths" is created by Anna
    And a new person Ben signs up
    And Ben creates a family of their own named "Ben Home"
    And Ben is a member of "The Smiths"
    When I sign in as the family member "Ben"
    And I open the Files page in the browser
    When the family member "Ben" leaves "The Smiths"
    Then the drive sidebar eventually lists the drives "Personal" and "Ben Home"
    When I open the family drive "The Smiths" at its address
    Then the page shows the not found view

