# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@wip @module:shell
Feature: Search text stays out of the web access log

  The web container records each request in its access log. The log keeps the
  method, the path and the status, and never the query string, so what a person
  types into a search box is not written to disk.

  Scenario: A file search leaves no search text in the web access log
    Given I am signed in as "Anna Kowalska", a regular member
    When I search for "tax-return-2026" through the web address
    Then the web access log has an entry for the files search
    And the web access log has no entry containing "tax-return-2026"

  Scenario: A notes search page load leaves no search text in the web access log
    Given I am signed in as "Anna Kowalska", a regular member
    When I open the notes search for "kitchen-plans-secret" through the web address
    Then the web access log has an entry for the notes page
    And the web access log has no entry containing "kitchen-plans-secret"

  Scenario: A calendar search leaves no search text in the web access log
    Given I am signed in as "Anna Kowalska", a regular member
    When I search the calendar for "dentist-visit-2026" through the web address
    Then the web access log has an entry for the calendar events search
    And the web access log has no entry containing "dentist-visit-2026"
