import { Switch, Route } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/index";
import CustomersPage from "./pages/customers";
import CustomerFormPage from "./pages/customer-form";
import CustomerProfilePage from "./pages/customer-profile";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000 } },
});

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Layout>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/customers" component={CustomersPage} />
          <Route path="/customers/new" component={CustomerFormPage} />
          <Route path="/customers/:id/edit">
            {(params) => <CustomerFormPage />}
          </Route>
          <Route path="/customers/:id" component={CustomerProfilePage} />
        </Switch>
      </Layout>

    </QueryClientProvider>
  );
}
