// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Given, When, Then } = createBdd(test);

const notImplemented = (): never => {
  throw new Error("Route code loading step is not implemented yet.");
};

Given("the code of the calendar area loads slowly", notImplemented);
Given("the next code load of the calendar area fails", notImplemented);
When("Anna hovers the link to the files area on a desktop screen", notImplemented);
When("Anna moves keyboard focus to the link to the files area on a desktop screen", notImplemented);
When("the code of the calendar area has loaded", notImplemented);
When("Anna chooses to try again", notImplemented);
Then("a page skeleton is shown inside the app shell", notImplemented);
Then("the app navigation is still visible", notImplemented);
Then("the calendar agenda heading is shown", notImplemented);
Then("the code of the files area has been requested", notImplemented);
Then("an error says the page could not be loaded", notImplemented);
Then("the focus is on the heading of the calendar agenda", notImplemented);
