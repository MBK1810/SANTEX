import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Auth Context & Guards
import { AuthProvider } from '../contexts/AuthContext';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';

// Auth Pages
import { LoginPage } from '../pages/auth/LoginPage';

import { PortalSelectionPage } from '../pages/auth/PortalSelectionPage';

// Layout
import { DashboardLayout } from '../components/layout/DashboardLayout';

// Portals
import { GovernmentDashboard } from '../pages/portals/government/GovernmentDashboard';
import { ManageHospitalsPage } from '../pages/portals/government/ManageHospitalsPage';
import { ViewDoctorsPage } from '../pages/portals/government/ViewDoctorsPage';
import { ViewPatientsPage } from '../pages/portals/government/ViewPatientsPage';
import { GovernmentAnalyticsPage } from '../pages/portals/government/GovernmentAnalyticsPage';
import { HospitalDashboard } from '../pages/portals/hospital/HospitalDashboard';
import { HospitalPatientsPage } from '../pages/portals/hospital/HospitalPatientsPage';
import { HospitalDoctorDirectoryPage } from '../pages/portals/hospital/HospitalDoctorDirectoryPage';
import { HospitalProfilePage } from '../pages/portals/hospital/HospitalProfilePage';
import { HospitalRegistrationPage } from '../pages/auth/HospitalRegistrationPage';
import { DoctorDashboard } from '../pages/portals/doctor/DoctorDashboard';
import { PatientDirectoryPage } from '../pages/portals/doctor/PatientDirectoryPage';
import { DoctorHistoryPage } from '../pages/portals/doctor/DoctorHistoryPage';
import { DoctorProfilePage } from '../pages/portals/doctor/DoctorProfilePage';
import { DoctorRegistrationPage } from '../pages/auth/DoctorRegistrationPage';
import { PatientDashboard } from '../pages/portals/patient/PatientDashboard';
import { PatientReportsPage } from '../pages/portals/patient/PatientReportsPage';
import { PatientRequestsPage } from '../pages/portals/patient/PatientRequestsPage';
import { PatientProfilePage } from '../pages/portals/patient/PatientProfilePage';
import { PatientDoctorDirectoryPage } from '../pages/portals/patient/PatientDoctorDirectoryPage';
import { PatientNotificationsPage } from '../pages/portals/patient/PatientNotificationsPage';

export const AppRouter: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth Routes */}
          <Route path="/" element={<PortalSelectionPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Portal Routes */}
          <Route path="/" element={<DashboardLayout />}>
            
            {/* Government Admin */}
            <Route element={<ProtectedRoute allowedRoles={['government_admin']} />}>
              <Route path="government/dashboard" element={<GovernmentDashboard />} />
              <Route path="government/hospitals" element={<ManageHospitalsPage />} />
              <Route path="government/doctors" element={<ViewDoctorsPage />} />
              <Route path="government/patients" element={<ViewPatientsPage />} />
              <Route path="government/analytics" element={<GovernmentAnalyticsPage />} />
            </Route>

            {/* Hospital Admin */}
            <Route element={<ProtectedRoute allowedRoles={['hospital_admin']} />}>
              <Route path="hospital/registration" element={<HospitalRegistrationPage />} />
              <Route path="hospital/dashboard" element={<HospitalDashboard />} />
              <Route path="hospital/doctors" element={<HospitalDoctorDirectoryPage />} />
              <Route path="hospital/patients" element={<HospitalPatientsPage />} />
              <Route path="hospital/profile" element={<HospitalProfilePage />} />
            </Route>

            {/* Doctor */}
            <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
              <Route path="doctor/registration" element={<DoctorRegistrationPage />} />
              <Route path="doctor/dashboard" element={<DoctorDashboard />} />
              <Route path="doctor/patients" element={<PatientDirectoryPage />} />
              <Route path="doctor/history" element={<DoctorHistoryPage />} />
              <Route path="doctor/profile" element={<DoctorProfilePage />} />
            </Route>

            {/* Patient */}
            <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
              <Route path="patient/dashboard" element={<PatientDashboard />} />
              <Route path="patient/reports" element={<PatientReportsPage />} />
              <Route path="patient/requests" element={<PatientRequestsPage />} />
              <Route path="patient/doctors" element={<PatientDoctorDirectoryPage />} />
              <Route path="patient/profile" element={<PatientProfilePage />} />
              <Route path="patient/notifications" element={<PatientNotificationsPage />} />
            </Route>

          </Route>

          {/* Default Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};
