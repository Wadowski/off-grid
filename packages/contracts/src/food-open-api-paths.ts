// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

export const foodOpenApiPaths = {
  "/food/units": {
    get: {
      operationId: "listFoodUnits",
      description:
        "The units stored in the database (g, ml, piece). Display units are converted in code and are not listed here.",
      responses: {
        "200": { description: "", content: jsonContent("FoodUnitList") },
      },
    },
  },
};
