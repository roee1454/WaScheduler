import { createBrowserRouter } from 'react-router-dom';
import { Layout } from "@/components/layout/Layout"
;
import { Home } from '@/pages/Home';
import { Schedules } from '@/pages/Schedules';
import { Automations } from '@/pages/Automations';
import { AutomationEditor } from "@/pages/automation-editor/AutomationEditor"
import { GoogleServices } from '@/pages/GoogleServices';
import { Profile } from '@/pages/Profile';


export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'schedules',
        element: <Schedules />,
      },
      {
        path: 'automations',
        element: <Automations />,
      },
      {
        path: 'automations/:id',
        element: <AutomationEditor />,
      },
      {
        path: 'google-services',
        element: <GoogleServices />,
      },
      {
        path: 'profile',
        element: <Profile />,
      },

    ],
  },
]);
