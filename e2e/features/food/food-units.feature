# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food @wip
Feature: Stored food units

  Scenario: A signed-in person reads the stored units
    Given a signed-in person
    When the person asks for the stored food units
    Then the stored food units are g, ml and piece

  Scenario: A request without a session cannot read the stored food units
    When a request without a session asks for the stored food units
    Then it is refused with "UNAUTHENTICATED"
