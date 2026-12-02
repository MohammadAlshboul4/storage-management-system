import { BrowserRouter } from "react-router";
import { AppRouter } from "./Router";
import { AppProviders } from "./providers";

export function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </AppProviders>
  );
}
