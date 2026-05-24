import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DoctorList from "./pages/Doctors/DoctorList";
import DoctorDetails from "./pages/Doctors/DoctorDetails";
import PatientList from "./pages/Patients/PatientList";
import PatientDetails from "./pages/Patients/PatientDetails";
import DiagnosisList from "./pages/Diagnoses/DiagnosisList";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route
                path="doctors"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN", "RECEPTIONIST"]}>
                    <DoctorList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctors/:id"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN", "RECEPTIONIST"]}>
                    <DoctorDetails />
                  </ProtectedRoute>
                }
              />
              <Route path="patients" element={<PatientList />} />
              <Route path="patients/:id" element={<PatientDetails />} />
              <Route path="diagnoses" element={<DiagnosisList />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
