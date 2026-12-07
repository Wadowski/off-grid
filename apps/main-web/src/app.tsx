// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { appRoutes } from "./routes.js";
import { startSession } from "./session/start-session.js";

export const App = () => {
  const [appRouter] = useState(() => createBrowserRouter(appRoutes));

  useEffect(() => {
    void startSession();
  }, []);

  return <RouterProvider router={appRouter} />;
};
